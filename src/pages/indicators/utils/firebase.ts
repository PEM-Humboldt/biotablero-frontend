import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  type Firestore,
  type DocumentData,
} from "firebase/firestore/lite";

const config = {
  apiKey: window._env_?.VITE_API_KEY || import.meta.env.VITE_API_KEY,
  authDomain: window._env_?.VITE_DOMAIN || import.meta.env.VITE_DOMAIN,
  projectId: window._env_?.VITE_PROJECT_ID || import.meta.env.VITE_PROJECT_ID,
  storageBucket:
    window._env_?.VITE_STORAGE_BUCKET || import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId:
    window._env_?.VITE_SENDER_ID || import.meta.env.VITE_SENDER_ID,
  appId: window._env_?.VITE_APP_ID || import.meta.env.VITE_APP_ID,
};

type TagsMap = Map<string, string[]>;
let firestore: Firestore | null = null;

const getDB = (): Firestore => {
  if (firestore !== null) {
    return firestore;
  }
  const app = initializeApp(config);
  firestore = getFirestore(app);
  return firestore;
};

const getIndicators = async (): Promise<(DocumentData & { id: string })[]> => {
  const db = getDB();
  const list = await getDocs(collection(db, "indicators"));
  return list.docs.map((indicatorDoc) => ({
    id: indicatorDoc.id,
    ...indicatorDoc.data(),
  }));
};

const getTags = async (): Promise<TagsMap> => {
  const tags = new Map<string, string[]>();
  const db = getDB();
  const list = await getDocs(collection(db, "tags"));

  list.docs.forEach((tagDoc) => {
    const tagInfo = tagDoc.data();
    const categoryId = String(tagInfo.category_id);
    const group = tags.get(categoryId) ?? [];

    group.push(String(tagInfo.tag));
    tags.set(categoryId, group);
  });

  const tagsArray = Array.from(tags);
  const catNames = await Promise.all(
    tagsArray.map(([cat]) => getDoc(doc(db, "tag_categories", cat))),
  );

  return new Map(
    catNames.map((cat, idx): [string, string[]] => [
      String(cat.data()?.category ?? ""),
      tagsArray[idx][1],
    ]),
  );
};

export { getIndicators, getTags };
