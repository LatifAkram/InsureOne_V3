import { useChatbotStore } from '@/stores/chatbot.store.ts'
import { MessageCircle, X } from 'lucide-react'

export default function ChatbotFAB() {
  const { isOpen, toggleChat } = useChatbotStore()

  return (
    <button
      onClick={toggleChat}
      className="fixed bottom-6 right-6 z-[1000] w-12 h-12 rounded-full bg-htc-primary text-white flex items-center justify-center shadow-md hover:bg-htc-primary-dark hover:shadow-lg transition-all duration-200"
    >
      {isOpen ? <X size={20} strokeWidth={2} /> : <MessageCircle size={20} strokeWidth={2} />}
    </button>
  )
}
