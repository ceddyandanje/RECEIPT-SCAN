
import React, { useState, useCallback, useMemo } from 'react';
import { ReceiptPane } from './components/ReceiptPane';
import { ChatPane } from './components/ChatPane';
import { ReceiptItem, ChatMessage, SplitResult } from './types';
import { parseReceipt, processChatCommand } from './services/geminiService';

const App: React.FC = () => {
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [tax, setTax] = useState(0);
  const [tip, setTip] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isProcessingChat, setIsProcessingChat] = useState(false);

  // Derived state for people list
  const people = useMemo(() => {
    const p = new Set<string>();
    items.forEach(item => item.assignedTo.forEach(person => p.add(person)));
    return Array.from(p);
  }, [items]);

  // Derived split results
  const splitResults = useMemo((): SplitResult[] => {
    const subtotal = items.reduce((acc, item) => acc + item.price, 0);
    if (subtotal === 0 || people.length === 0) return [];

    return people.map(person => {
      // Calculate base amount for this person
      const baseAmount = items.reduce((acc, item) => {
        if (item.assignedTo.includes(person)) {
          return acc + (item.price / item.assignedTo.length);
        }
        return acc;
      }, 0);

      const proportion = baseAmount / subtotal;
      const personTax = proportion * tax;
      const personTip = proportion * tip;

      return {
        person,
        baseAmount,
        proportion,
        taxAmount: personTax,
        tipAmount: personTip,
        total: baseAmount + personTax + personTip
      };
    });
  }, [items, tax, tip, people]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const data = await parseReceipt(base64);
        setItems(data.items);
        setTax(data.tax);
        setTip(data.tip);
        setIsParsing(false);
        setMessages([{
          id: Date.now().toString(),
          role: 'assistant',
          content: "I've parsed your receipt! You can now start assigning items. For example, say 'Mark had the burger' or 'Assign everything to Sarah'."
        }]);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error parsing receipt:", error);
      setIsParsing(false);
      alert("Failed to parse receipt. Please try again.");
    }
  };

  const handleSendMessage = async (text: string) => {
    if (items.length === 0) {
      alert("Please upload a receipt first!");
      return;
    }

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text
    };
    setMessages(prev => [...prev, newUserMsg]);
    setIsProcessingChat(true);

    try {
      const { assignments, message } = await processChatCommand(text, items, people);
      
      setItems(prevItems => prevItems.map(item => {
        if (assignments[item.id]) {
          return { ...item, assignedTo: assignments[item.id] };
        }
        return item;
      }));

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: message
      }]);
    } catch (error) {
      console.error("Error processing chat:", error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I had trouble understanding that command. Could you try rephrasing?"
      }]);
    } finally {
      setIsProcessingChat(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full">
      <div className="w-full md:w-1/2 h-1/2 md:h-full overflow-hidden">
        <ReceiptPane 
          items={items} 
          tax={tax} 
          tip={tip} 
          isLoading={isParsing} 
          onUpload={handleFileUpload} 
        />
      </div>
      <div className="w-full md:w-1/2 h-1/2 md:h-full overflow-hidden">
        <ChatPane 
          messages={messages} 
          splitResults={splitResults} 
          onSendMessage={handleSendMessage} 
          isProcessing={isProcessingChat}
        />
      </div>
    </div>
  );
};

export default App;
