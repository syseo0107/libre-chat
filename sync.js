// 수업 진행 동기화 (Firebase Realtime Database)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, remove, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-nY_BqcZpY0hLBG_-bqEOpyENZTpGXL8",
  authDomain: "librechat-sync.firebaseapp.com",
  databaseURL: "https://librechat-sync-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "librechat-sync",
  storageBucket: "librechat-sync.firebasestorage.app",
  messagingSenderId: "174620287213",
  appId: "1:174620287213:web:d28a49c2e63d52a9276ce4"
};

export const STEPS = [
  ["s1", "설치 전 준비"], ["s2", "Git 설치"], ["s3", "Docker Desktop 설치"],
  ["s4", "LibreChat 내려받기"], ["s5", ".env 파일과 보안 키"], ["s6", "코디세이 API 키 준비"],
  ["s7", ".env에 API 키 넣기"], ["s8", "추가 AI 연결 (선택)"], ["s9", "실행하고 로그인"],
  ["s10", "중지·업데이트·백업"], ["s11", "문제 해결"]
];

// 수업 코드: 주소의 ?s=코드 (영문, 숫자, -, _ 20자 이내). 없으면 main
export function sessionCode() {
  const raw = new URLSearchParams(location.search).get("s") || "main";
  return /^[A-Za-z0-9_-]{1,20}$/.test(raw) ? raw : "main";
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let uidPromise = null;
export function signIn() {
  if (!uidPromise) {
    uidPromise = signInAnonymously(auth).then((c) => c.user.uid);
    uidPromise.catch(() => { uidPromise = null; });
  }
  return uidPromise;
}

export async function saveStudent(code, name, checks) {
  const uid = await signIn();
  const clean = {};
  STEPS.forEach(([id]) => { if (checks[id]) clean[id] = true; });
  await set(ref(db, `sessions/${code}/students/${uid}`), {
    name: String(name).trim().slice(0, 20), checks: clean, updatedAt: Date.now()
  });
}

export async function removeStudent(code) {
  const uid = await signIn();
  await remove(ref(db, `sessions/${code}/students/${uid}`));
}

// cb(students: [{uid, name, checks, updatedAt}]) 을 실시간으로 호출
export async function watchStudents(code, cb, onError) {
  await signIn();
  return onValue(ref(db, `sessions/${code}/students`), (snap) => {
    const v = snap.val() || {};
    cb(Object.keys(v).map((uid) => ({
      uid, name: String(v[uid].name || ""), checks: v[uid].checks || {}, updatedAt: v[uid].updatedAt || 0
    })));
  }, onError);
}
