'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '@/firebase';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface DiscordUser {
  id: string;
  username: string;
  avatar: string | null;
  discriminator: string;
  email?: string;
}

interface AuthContextType {
  user: DiscordUser | null;
  accessToken: string | null;
  login: () => void;
  logout: () => void;
  isLoading: boolean;
  firebaseUid: string | null;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DiscordUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('discord_user');
    const storedToken = localStorage.getItem('discord_access_token');
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setAccessToken(storedToken);
      } catch (e) {
        localStorage.removeItem('discord_user');
        localStorage.removeItem('discord_access_token');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseUid(firebaseUser.uid);
        // Check if admin
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists() && userDoc.data().role === 'admin') {
          setIsAdmin(true);
        } else if (firebaseUser.email === 'ganghyeon0sgn@gmail.com' && firebaseUser.emailVerified) {
          setIsAdmin(true);
        }
      } else {
        setFirebaseUid(null);
        setIsAdmin(false);
      }
      setIsLoading(false);
    });

    const handleMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }

      if (event.data?.type === 'DISCORD_AUTH_SUCCESS') {
        const userData = event.data.user;
        const token = event.data.accessToken;
        setUser(userData);
        setAccessToken(token);
        localStorage.setItem('discord_user', JSON.stringify(userData));
        localStorage.setItem('discord_access_token', token);

        // Sign in anonymously to Firebase
        try {
          const userCredential = await signInAnonymously(auth);
          const uid = userCredential.user.uid;
          
          // Sync user to Firestore
          const userRef = doc(db, 'users', uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid,
              discordId: userData.id,
              username: userData.username,
              role: 'user', // Default role
              createdAt: new Date().toISOString()
            });
          }
        } catch (error) {
          console.error('Firebase auth error:', error);
        }
      } else if (event.data?.type === 'DISCORD_AUTH_ERROR') {
        console.error('Discord Auth Error:', event.data.error);
        alert('Discord 로그인에 실패했습니다. 환경 변수 설정을 확인해주세요.');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      unsubscribe();
    };
  }, []);

  const login = async () => {
    try {
      const response = await fetch('/api/auth/discord/url');
      if (!response.ok) {
        throw new Error('Failed to get auth URL');
      }
      const { url } = await response.json();

      const authWindow = window.open(
        url,
        'discord_oauth_popup',
        'width=600,height=800'
      );

      if (!authWindow) {
        alert('팝업이 차단되었습니다. 이 사이트의 팝업을 허용해주세요.');
      }
    } catch (error) {
      console.error('OAuth error:', error);
      alert('Discord 로그인을 시작할 수 없습니다. 서버 설정을 확인해주세요.');
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('discord_user');
    localStorage.removeItem('discord_access_token');
    auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout, isLoading, firebaseUid, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
