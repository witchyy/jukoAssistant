"use client"

import { useState, useEffect, useRef } from "react"
import { Send } from "lucide-react"

export default function JukoAIUI() {
const messagesEndRef = useRef<HTMLDivElement | null>(null)

const [messages, setMessages] = useState<any[]>([
{
sender: "juko",
text: "Hai, gue Juko. Ada apa nih?",
},
])

const [input, setInput] = useState("")
const [memory, setMemory] = useState<string[]>([])
const [loading, setLoading] = useState(false)
const [emotion, setEmotion] = useState("normal")

// LOAD SAVED DATA
useEffect(() => {
const savedMessages = localStorage.getItem("juko_messages")
const savedMemory = localStorage.getItem("juko_memory")

if (savedMessages) {
  setMessages(JSON.parse(savedMessages))
}

if (savedMemory) {
  setMemory(JSON.parse(savedMemory))
}


}, [])

// SAVE CHAT
useEffect(() => {
localStorage.setItem(
"juko_messages",
JSON.stringify(messages.slice(-50))
)
}, [messages])

// SAVE MEMORY
useEffect(() => {
localStorage.setItem(
"juko_memory",
JSON.stringify(memory)
)
}, [memory])

// AUTO SCROLL
useEffect(() => {
messagesEndRef.current?.scrollIntoView({
behavior: "smooth",
})
}, [messages, loading])

const handleSend = async () => {
if (!input.trim()) return

const userMessage = {
  sender: "user",
  text: input,
}

setMessages((prev) => [...prev, userMessage])

const currentInput = input
setInput("")
setLoading(true)

const updatedMemory = [...memory]

const lowerInput = currentInput.toLowerCase()

// EMOTION DETECTION
let currentEmotion = "normal"

if (
  lowerInput.includes("aku sakit") ||
  lowerInput.includes("rumah sakit") ||
  lowerInput.includes("pusing") ||
  lowerInput.includes("mual") ||
  lowerInput.includes("capek") ||
  lowerInput.includes("stress")
) {
  currentEmotion = "worried"
}

else if (
  lowerInput.includes("cowok") ||
  lowerInput.includes("jalan sama") ||
  lowerInput.includes("deket sama") ||
  lowerInput.includes("arkan") ||
  lowerInput.includes("dia ganteng") ||
  lowerInput.includes("mantan")
) {
  currentEmotion = "jealous"
}

else if (
  lowerInput.includes("sedih") ||
  lowerInput.includes("takut") ||
  lowerInput.includes("nangis")
) {
  currentEmotion = "soft"
}

else if (
  lowerInput.includes("senang") ||
  lowerInput.includes("happy")
) {
  currentEmotion = "happy"
}

else if (
  lowerInput.includes("marah") ||
  lowerInput.includes("benci") ||
  lowerInput.includes("kamu jahat") ||
  lowerInput.includes("kamu ninggalin aku") ||
  lowerInput.includes("kesel")
) {
  currentEmotion = "tense"
}

setEmotion(currentEmotion)

// MEMORY SAVE
if (
  lowerInput.includes("aku suka") ||
  lowerInput.includes("gue suka") ||
  lowerInput.includes("aku takut") ||
  lowerInput.includes("aku benci") ||
  lowerInput.includes("rumah sakit") ||
  lowerInput.includes("stress") ||
  lowerInput.includes("sedih")
) {
  updatedMemory.push(currentInput)
}

const uniqueMemory = [...new Set(updatedMemory)]

setMemory(uniqueMemory)

try {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      message: currentInput,
      messages: messages.slice(-10),
      memory: uniqueMemory,
      emotion: currentEmotion,
    }),
  })

  const data = await response.json()

  const aiMessage = {
    sender: "juko",
    text: data.reply,
  }

  setMessages((prev) => [...prev, aiMessage])
} catch (error) {
  console.error(error)
} finally {
  setLoading(false)
}


}

return ( <div className="min-h-screen bg-[#1f2d24] flex items-start justify-center relative px-4 py-6 text-[#f3efe4] overflow-y-auto">
{/* BACKGROUND BLUR */} <div className="absolute w-[500px] h-[500px] bg-[#516d5b] opacity-20 blur-3xl rounded-full top-[-120px] left-[-120px]" /> <div className="absolute w-[400px] h-[400px] bg-[#c7b8a2] opacity-10 blur-3xl rounded-full bottom-[-120px] right-[-120px]" />

  {/* PHONE CONTAINER */}
 <div className="relative z-10 w-full max-w-md h-[85vh] min-h-[700px] bg-[#2d3f34]/90 backdrop-blur-xl border border-[#607767] rounded-[38px] shadow-[0_0_60px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col">

    {/* HEADER */}
    <div className="px-5 py-5 border-b border-[#4d6655] bg-[#32463a]/90 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[15px] tracking-[0.3em] font-semibold text-[#f4f1e8]">
            JUKO
          </h1>

          <p className="text-xs text-[#b9c6ba] mt-1 italic">
            online
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#d8f6d8] animate-pulse" />

          <div className="text-[11px] text-[#d4ddd1]">
            active
          </div>
        </div>
      </div>
    </div>

    {/* CHAT AREA */}
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5 bg-gradient-to-b from-[#2a3b31] to-[#243229] scrollbar-thin scrollbar-thumb-[#506756] scrollbar-track-transparent">

      {messages.map((msg, index) => (
        <div
          key={index}
          className={`flex ${
            msg.sender === "user"
              ? "justify-end"
              : "justify-start"
          }`}
        >
          <div
            className={`max-w-[82%] px-4 py-3 rounded-[26px] shadow-lg transition-all duration-300 animate-in fade-in zoom-in-95 ${
              msg.sender === "user"
                ? "bg-[#d7c8b1] text-[#26352b] rounded-br-md"
                : "bg-[#445c4d] text-[#f2efe7] rounded-bl-md"
            }`}
          >
            <p className="text-[14px] leading-relaxed break-words">
              {msg.text}
            </p>
          </div>
        </div>
      ))}

      {/* TYPING */}
      {loading && (
        <div className="flex justify-start animate-pulse">
          <div className="bg-[#445d4d] px-4 py-3 rounded-[24px] rounded-bl-md flex gap-1 items-center shadow-md">
            <div className="w-2 h-2 rounded-full bg-[#dfe7dc] animate-bounce" />
            <div className="w-2 h-2 rounded-full bg-[#dfe7dc] animate-bounce delay-100" />
            <div className="w-2 h-2 rounded-full bg-[#dfe7dc] animate-bounce delay-200" />
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>

    {/* FOOTER */}
    <div className="p-4 border-t border-[#4f6757] bg-[#32463a]/95 backdrop-blur-xl">
      <div className="flex items-center gap-3 bg-[#445b4d] rounded-[24px] px-4 py-3 shadow-inner border border-[#5f7867]">

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSend()
            }
          }}
          placeholder="message juko..."
          className="bg-transparent outline-none flex-1 text-sm text-[#f3efe4] placeholder:text-[#c6d0c4]"
        />

        <button
          onClick={handleSend}
          disabled={loading}
          className="bg-[#d8cab3] text-[#26352b] p-3 rounded-2xl hover:scale-105 active:scale-95 transition duration-200 shadow-lg disabled:opacity-50"
        >
          <Send size={18} strokeWidth={2.7} />
        </button>
      </div>
    </div>
  </div>
</div>


)
}
