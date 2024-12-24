import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { collection, addDoc, query, orderBy, limit, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDUxlQjNc6SWzXFydTM6es9aPYE1oUaro4",
  authDomain: "hmplayfun.firebaseapp.com",
  projectId: "hmplayfun",
  storageBucket: "hmplayfun.firebasestorage.app",
  messagingSenderId: "445476124217",
  appId: "1:445476124217:web:9c3b0565e67c61598a3fe8",
  measurementId: "G-ZBSW7SK7ED"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export async function addScore(score: {name: string, score: number}) {
  await addDoc(collection(db, 'scores'), {
    ...score,
    timestamp: new Date()
  });
}

export async function getTopScores(limitCount: number = 10) {
  const q = query(
    collection(db, 'scores'), 
    orderBy('score', 'desc'), 
    limit(limitCount)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data());
}