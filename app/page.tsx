"use client";

import { useEffect, useState, useRef, FormEvent } from "react";
import { auth, db } from "../firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  onSnapshot,
  DocumentData,
} from "firebase/firestore";

// Cursos disponíveis
const courses = [
  {
    id: "ads",
    title: "Análise e Desenvolvimento de Sistemas",
    description: "Discussões sobre tecnologia, programação e projetos",
  },
  {
    id: "direito",
    title: "Direito",
    description: "Debates jurídicos, estudos de caso e dúvidas acadêmicas",
  },
  {
    id: "medicina",
    title: "Medicina",
    description: "Discussões sobre saúde, prática médica e revisões",
  },
];

// Tipagem das mensagens
interface Message {
  id: string;
  uid: string;
  email: string;
  text: string;
  createdAt: any;
}

// Tipagem do componente Chat
interface ChatProps {
  roomId: string;
  onLeave: () => void;
}

// Componente Chat
function Chat({ roomId, onLeave }: ChatProps) {
  const [msgs, setMsgs] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, "rooms", roomId, "messages"),
      orderBy("createdAt", "asc"),
      limit(200)
    );

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }));
      setMsgs(data as Message[]);
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    });

    return () => unsub();
  }, [roomId]);

  const send = async () => {
    const t = text.trim();
    if (!t) return;
    const user = auth.currentUser;
    if (!user) return;

    await addDoc(collection(db, "rooms", roomId, "messages"), {
      uid: user.uid,
      email: user.email,
      text: t,
      createdAt: serverTimestamp(),
    });

    setText("");
  };

  return (
    <div className="max-w-2xl w-full mx-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">{courses.find(c => c.id === roomId)?.title}</h2>
        <div className="flex gap-2">
          <button onClick={onLeave} className="px-3 py-1 border rounded">Sair da sala</button>
          <button onClick={() => signOut(auth)} className="px-3 py-1 border rounded">Sair da conta</button>
        </div>
      </div>

      <div ref={listRef} className="h-80 overflow-y-auto border rounded p-3 bg-white">
        {msgs.map((m) => (
          <div key={m.id} className="mb-2">
            <div className="text-xs opacity-70">{m.email || "anônimo"}</div>
            <div className="text-sm">{m.text}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Digite sua mensagem…"
          className="flex-1 border rounded px-3 py-2"
        />
        <button onClick={send} className="px-4 py-2 border rounded">Enviar</button>
      </div>
    </div>
  );
}

// Página principal
export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [room, setRoom] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const submitAuth = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email, pass);
      } else {
        await createUserWithEmailAndPassword(auth, email, pass);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <form onSubmit={submitAuth} className="w-full max-w-sm bg-white p-6 rounded-xl border">
          <h1 className="text-2xl font-bold mb-4">Acesse sua conta</h1>
          <input
            type="email"
            className="w-full border rounded px-3 py-2 mb-2"
            placeholder="Seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="w-full border rounded px-3 py-2 mb-4"
            placeholder="Senha (mín. 6)"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            required
            minLength={6}
          />
          <button type="submit" className="w-full py-2 border rounded mb-2">
            {mode === "signin" ? "Entrar" : "Criar conta"}
          </button>
          <button
            type="button"
            className="w-full py-2 border rounded"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          >
            {mode === "signin" ? "Quero me cadastrar" : "Já tenho conta"}
          </button>
        </form>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md bg-white p-6 rounded-xl border">
          <h1 className="text-2xl font-bold mb-4">Escolha seu curso</h1>
          <div className="grid grid-cols-1 gap-3">
            {courses.map(c => (
              <button key={c.id} className="border rounded p-3 text-left" onClick={() => setRoom(c.id)}>
                <div className="font-semibold">{c.title}</div>
                <div className="text-sm opacity-70">{c.description}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-between">
            <div className="text-sm opacity-70">Logado como {user.email}</div>
            <button onClick={() => signOut(auth)} className="px-3 py-1 border rounded">Sair da conta</button>
          </div>
        </div>
      </div>
    );
  }

  return <Chat roomId={room} onLeave={() => setRoom(null)} />;
}
