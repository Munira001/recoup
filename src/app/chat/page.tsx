import { Suspense } from "react";
import ChatClient from "./ChatClient";

export const metadata = { title: "Chat · Recoup" };

export default function ChatPage() {
  return (
    <Suspense>
      <ChatClient />
    </Suspense>
  );
}
