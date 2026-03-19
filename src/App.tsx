/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { GameStatus, GameRound, Bet, ChatMessage, UserProfile } from './types';
import { GameCanvas } from './components/GameCanvas';
import { MultiplierDisplay } from './components/MultiplierDisplay';
import { BettingPanel } from './components/BettingPanel';
import { ChatPanel } from './components/ChatPanel';
import { Leaderboard } from './components/Leaderboard';
import { Trophy, Users, Wallet, LogIn, LogOut, MessageSquare, LayoutGrid, Settings, Info, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getAIAdvice, moderateChat } from './services/geminiService';
import { auth, db } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  updateDoc, 
  serverTimestamp,
  getDocFromServer
} from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  // --- State ---
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.WAITING);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [history, setHistory] = useState<{ time: number; value: number }[]>([]);
  const [currentBet, setCurrentBet] = useState<Bet | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [topWinners, setTopWinners] = useState<{ uid: string; displayName: string; totalWins: number }[]>([]);
  const [recentBigWins, setRecentBigWins] = useState<{ uid: string; displayName: string; amount: number; multiplier: number }[]>([]);
  const [commentary, setCommentary] = useState<string[]>([]);
  const [aiAdvice, setAiAdvice] = useState<string>('Welcome to the field! Ready for a big hit?');
  const [isModerating, setIsModerating] = useState(false);
  const [showFairness, setShowFairness] = useState(false);

  // --- Effects ---
  // Test Firestore Connection
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch or create user profile
        const userRef = doc(db, 'users', firebaseUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            setUser(userSnap.data() as UserProfile);
          } else {
            const newUser: UserProfile = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'CricketFan',
              balance: 1000,
              totalBets: 0,
              totalWins: 0,
            };
            await setDoc(userRef, newUser);
            setUser(newUser);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        }
      } else {
        setUser(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Sync User Profile
  useEffect(() => {
    if (!user?.uid) return;
    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        setUser(doc.data() as UserProfile);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user?.uid}`);
    });
    return () => unsubscribe();
  }, [user?.uid]);

  // Sync Chat
  useEffect(() => {
    if (!isAuthReady || !auth.currentUser) return;
    const chatQuery = query(collection(db, 'chat'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(chatQuery, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)).reverse();
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chat');
    });
    return () => unsubscribe();
  }, [isAuthReady]);

  // Sync Leaderboard
  useEffect(() => {
    if (!isAuthReady || !auth.currentUser) return;
    const leadersQuery = query(collection(db, 'users'), orderBy('totalWins', 'desc'), limit(10));
    const unsubscribe = onSnapshot(leadersQuery, (snapshot) => {
      const leaders = snapshot.docs.map(doc => ({ uid: doc.id, displayName: doc.data().displayName, totalWins: doc.data().totalWins }));
      setTopWinners(leaders);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
    return () => unsubscribe();
  }, [isAuthReady]);

  // AI Personalization
  useEffect(() => {
    if (user && user.totalBets > 0 && user.totalBets % 5 === 0) {
      const updateAdvice = async () => {
        const advice = await getAIAdvice({
          balance: user.balance,
          totalBets: user.totalBets,
          totalWins: user.totalWins,
        });
        setAiAdvice(advice);
      };
      updateAdvice();
    }
  }, [user?.totalBets]);

  // Connect to WebSocket Server
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'GAME_STATE') {
        setGameStatus(data.status);
        setMultiplier(data.multiplier);
        setHistory([{ time: Date.now(), value: data.multiplier }]);
        if (data.commentary) setCommentary(data.commentary);
        
        // Reset current bet if round is over
        if (data.status === 'WAITING') {
          setCurrentBet(null);
        }
      } else if (data.type === 'TICK') {
        setMultiplier(data.multiplier);
        setHistory((h) => [...h, { time: Date.now(), value: data.multiplier }]);
      } else if (data.type === 'COMMENTARY') {
        setCommentary((prev) => [...prev, data.text]);
      }
    };

    return () => ws.close();
  }, []);

  // --- Handlers ---
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handlePlaceBet = async (amount: number) => {
    if (!user || user.balance < amount) return;
    
    const betData: Bet = {
      uid: user.uid,
      displayName: user.displayName,
      amount,
      cashedOut: false,
      timestamp: Date.now(),
    };

    try {
      // Update user balance locally and in Firestore
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        balance: user.balance - amount,
        totalBets: user.totalBets + 1
      });

      // Store bet in current round (using a dummy roundId for now, or could use startTime as roundId)
      const roundId = 'current'; // In a real app, this would be the actual round ID from the server
      await addDoc(collection(db, `rounds/${roundId}/bets`), betData);
      
      setCurrentBet(betData);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bets');
    }
  };

  const handleCashOut = async () => {
    if (!currentBet || currentBet.cashedOut || !user) return;
    const winAmount = currentBet.amount * multiplier;

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        balance: user.balance + winAmount,
        totalWins: user.totalWins + winAmount
      });

      // Update bet status (this would need the bet document ID)
      // For simplicity in this MVP, we're just updating the local state
      // In a full implementation, we'd store the betId when creating it
      setCurrentBet({
        ...currentBet,
        cashedOut: true,
        multiplier,
        winAmount,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!user) return;
    
    setIsModerating(true);
    const isApproved = await moderateChat(text);
    setIsModerating(false);

    if (!isApproved) {
      const systemMsg: ChatMessage = {
        id: Date.now().toString(),
        uid: 'system',
        displayName: 'System',
        text: 'Message rejected by AI moderation.',
        timestamp: Date.now(),
        isAI: true,
      };
      setMessages((prev) => [...prev, systemMsg]);
      return;
    }

    const newMessage = {
      uid: user.uid,
      displayName: user.displayName,
      text,
      timestamp: Date.now(),
    };

    try {
      await addDoc(collection(db, 'chat'), newMessage);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'chat');
    }

    // AI Assistant Logic
    if (text.toLowerCase().startsWith('@ai')) {
      const aiResponse = await getAIAdvice({ query: text });
      const aiMessage = {
        uid: 'ai-assistant',
        displayName: 'Gemini AI',
        text: aiResponse,
        timestamp: Date.now(),
        isAI: true,
      };
      try {
        await addDoc(collection(db, 'chat'), aiMessage);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'chat');
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="h-16 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <Trophy className="w-6 h-6 text-zinc-950" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-black uppercase tracking-tighter leading-none">Cricket Multiplier</h1>
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">AI Powered</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-4">
            <button className="text-xs font-bold text-zinc-500 hover:text-zinc-200 uppercase tracking-widest transition-colors">Games</button>
            <button className="text-xs font-bold text-zinc-500 hover:text-zinc-200 uppercase tracking-widest transition-colors">Leaderboard</button>
            <button className="text-xs font-bold text-zinc-500 hover:text-zinc-200 uppercase tracking-widest transition-colors">Provably Fair</button>
          </nav>

          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-2xl">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-black text-zinc-100">₹{user.balance.toFixed(2)}</span>
              </div>
              <button
                onClick={handleLogout}
                className="w-10 h-10 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl flex items-center justify-center transition-colors"
              >
                <LogOut className="w-4 h-4 text-zinc-400" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="px-6 h-10 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm uppercase tracking-widest rounded-xl transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Game Area */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-6">
              <GameCanvas status={gameStatus} multiplier={multiplier} />
              <BettingPanel
                status={gameStatus}
                multiplier={multiplier}
                balance={user?.balance || 0}
                onBet={handlePlaceBet}
                onCashOut={handleCashOut}
                currentBet={currentBet}
              />
            </div>
            <MultiplierDisplay status={gameStatus} multiplier={multiplier} history={history} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Live Commentary</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">AI Advice: {aiAdvice}</span>
                </div>
              </div>
              <div className="flex-1 min-h-[100px] flex items-center justify-center text-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={commentary[commentary.length - 1]}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-xl font-medium text-zinc-300 italic"
                  >
                    "{commentary[commentary.length - 1] || 'The match is about to begin...'}"
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Players</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Online</span>
                  <span className="font-bold text-emerald-400">1,248</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Total Bets</span>
                  <span className="font-bold text-zinc-200">₹45,200</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Social & Leaderboard */}
        <div className="xl:col-span-4 flex flex-col gap-6 h-[calc(100vh-120px)] sticky top-24">
          <div className="flex-1 min-h-0">
            <ChatPanel messages={messages} onSendMessage={handleSendMessage} currentUserUid={user?.uid || ''} isModerating={isModerating} />
          </div>
          <div className="h-1/2 min-h-0">
            <Leaderboard topWinners={topWinners} recentBigWins={recentBigWins} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-12 border-t border-zinc-900 flex flex-col items-center gap-6 opacity-50">
        <div className="flex items-center gap-8">
          <button onClick={() => setShowFairness(true)} className="text-[10px] font-bold uppercase tracking-[0.2em] hover:text-emerald-500 transition-colors">Provably Fair</button>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Responsible Gaming</span>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Terms of Service</span>
        </div>
        <p className="text-[10px] text-zinc-500 max-w-md text-center">
          Cricket Multiplier AI is a virtual currency game. No real money is involved. Play responsibly.
        </p>
      </footer>

      {/* Provably Fair Modal */}
      <AnimatePresence>
        {showFairness && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl flex flex-col gap-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  <h2 className="text-xl font-black uppercase tracking-tighter">Provably Fair</h2>
                </div>
                <button onClick={() => setShowFairness(false)} className="w-8 h-8 flex items-center justify-center bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors">
                  <LayoutGrid className="w-4 h-4 rotate-45" />
                </button>
              </div>
              
              <div className="flex flex-col gap-4 text-sm text-zinc-400 leading-relaxed">
                <p>
                  Our game uses a transparent and verifiable system to ensure every round is fair. The crash point is determined by a combination of:
                </p>
                <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 font-mono text-xs flex flex-col gap-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Server Seed:</span>
                    <span className="text-zinc-300 truncate ml-4">0x7a2...f4e</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Client Seed:</span>
                    <span className="text-zinc-300">CRICKET_MULTI_AI</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Nonce:</span>
                    <span className="text-zinc-300">1,248</span>
                  </div>
                </div>
                <p>
                  The final crash point is calculated using an HMAC-SHA256 hash of these values, ensuring that neither the player nor the house can predict or manipulate the outcome.
                </p>
              </div>

              <button
                onClick={() => setShowFairness(false)}
                className="w-full h-14 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold uppercase tracking-widest rounded-xl transition-all"
              >
                Understood
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
