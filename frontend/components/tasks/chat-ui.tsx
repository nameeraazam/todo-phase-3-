'use client';

import { useState, useRef, useEffect } from 'react';
import { Task } from '@/types';

interface ChatUIProps {
  tasks: Task[];
  onTaskUpdate: (updatedTask: Task) => void;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'system';
  timestamp: Date;
}

export default function ChatUI({ tasks, onTaskUpdate }: ChatUIProps) {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your Task Assistant. You can update your tasks by typing commands like: "update task #1 to completed" or "change title of task #2 to New Title"',
      sender: 'system',
      timestamp: new Date(),
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const processCommand = async (command: string): Promise<boolean> => {
    const lowerCmd = command.toLowerCase().trim();
    console.log('Task Assistant processing command:', lowerCmd);
    
    // Match patterns like: "update task #1 to completed", "mark task #2 as incomplete", etc.
    // Enhanced regex to handle "task", "#", or both, and more flexible "to/as/is" connectors
    const updatePattern = /^(update|mark|change)\s+(?:task\s*)?(#)?(\d+)\s+(?:to|as|is)?\s*(completed|incomplete|active|title\s+to|name\s+to)\s*(.+)?$/i;
    const match = command.match(updatePattern);
    
    if (match) {
      console.log('Command matched update pattern:', match);
      // With the new regex:
      // match[1] = action (update/mark/change)
      // match[2] = # (optional)
      // match[3] = task number (digit)
      // match[4] = action type (completed/incomplete/active/title to/name to)
      // match[5] = new title (optional, for title updates)
      
      const taskNumber = parseInt(match[3], 10);
      console.log(`Resolving task number #${taskNumber} against ${tasks.length} tasks`);
      
      if (isNaN(taskNumber) || taskNumber <= 0 || taskNumber > tasks.length) {
        console.warn(`Invalid task number: ${taskNumber}. Task list length: ${tasks.length}`);
        addSystemMessage(`Invalid task number. Please specify a task between 1 and ${tasks.length}.`);
        return true;
      }
      
      const taskIndex = taskNumber - 1;
      const task = tasks[taskIndex];
      console.log(`Found task at index ${taskIndex}:`, task);
      const action = match[4].toLowerCase();
      
      if (action === 'completed' || action === 'incomplete' || action === 'active') {
        const completed = action === 'completed';
        
        setIsProcessing(true);
        try {
          console.log(`Updating task ${task.id} completion to: ${completed}`);
          const updatedTask = { ...task, completed, completedAt: completed ? new Date().toISOString() : null };
          await onTaskUpdate(updatedTask);
          addSystemMessage(`✅ Task #${taskNumber} "${task.title}" marked as ${action}.`);
        } catch (error) {
          console.error('Error updating task completion:', error);
          addSystemMessage(`❌ Failed to update task. Please try again.`);
        } finally {
          setIsProcessing(false);
        }
      } else if (action.includes('title') || action.includes('name')) {
        const newTitle = match[5]?.trim();
        if (newTitle) {
          setIsProcessing(true);
          try {
            console.log(`Updating task ${task.id} title to: ${newTitle}`);
            const updatedTask = { ...task, title: newTitle };
            await onTaskUpdate(updatedTask);
            addSystemMessage(`✅ Task #${taskNumber} title updated to "${newTitle}".`);
          } catch (error) {
            console.error('Error updating task title:', error);
            addSystemMessage(`❌ Failed to update task title. Please try again.`);
          } finally {
            setIsProcessing(false);
          }
        } else {
          addSystemMessage('Please provide a new title for the task.');
        }
      }
      return true;
    }
    
    // Show available tasks - more flexible matching
    if (
      (lowerCmd.includes('show') && lowerCmd.includes('tasks')) || 
      (lowerCmd.includes('list') && lowerCmd.includes('tasks')) ||
      (lowerCmd.includes('what') && lowerCmd.includes('tasks')) ||
      lowerCmd === 'tasks' || 
      lowerCmd === 'ls'
    ) {
      console.log('Command matched "show tasks" pattern');
      if (!tasks || tasks.length === 0) {
        addSystemMessage('📋 You have no tasks.');
      } else {
        let taskList = '📋 Your tasks:\n';
        tasks.forEach((task, index) => {
          const status = task.completed ? '✓' : '○';
          taskList += `${index + 1}. [${status}] ${task.title}\n`;
        });
        addSystemMessage(taskList);
      }
      return true;
    }
    
    // Add a new task
    if (lowerCmd.startsWith('add task') || lowerCmd.startsWith('create task')) {
      const title = command.substring(command.indexOf(' ') + 1).trim();
      if (title) {
        addSystemMessage(`💡 Adding new tasks isn't supported via chat yet. Please use the form on the dashboard.`);
      } else {
        addSystemMessage('Please provide a title for the new task. Example: "add task Buy groceries"');
      }
      return true;
    }
    
    return false; // Command not recognized
  };

  const addSystemMessage = (text: string) => {
    setMessages(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        text,
        sender: 'system',
        timestamp: new Date(),
      }
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim() || isProcessing) return;
    
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Clear input immediately
    setInputValue('');
    
    // Process the command
    const isProcessed = await processCommand(inputValue);
    
    if (!isProcessed) {
      addSystemMessage(`❓ Sorry, I didn't understand that command. Try commands like: "update task #1 to completed", "mark task #2 as incomplete", or "show tasks".`);
    }
  };

  return (
    <div className="flex flex-col h-[500px] border border-gray-200 rounded-lg shadow-sm">
      <div className="bg-indigo-600 text-white p-4 rounded-t-lg">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
          <h3 className="font-medium">Task Assistant</h3>
        </div>
        <p className="text-sm opacity-80">Chat with me to update your tasks</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className={`mb-4 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.sender === 'user' 
                  ? 'bg-indigo-500 text-white rounded-br-none' 
                  : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
              }`}
            >
              <div className="whitespace-pre-wrap">{message.text}</div>
              <div className={`text-xs mt-1 ${message.sender === 'user' ? 'text-indigo-200' : 'text-gray-500'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start mb-4">
            <div className="bg-white text-gray-800 border border-gray-200 rounded-lg rounded-bl-none px-4 py-2 max-w-[80%]">
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing your request...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 bg-white">
        <div className="flex">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type a command to update tasks..."
            disabled={isProcessing}
            className={`flex-1 border border-gray-300 rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
              isProcessing ? 'bg-gray-100 cursor-not-allowed' : ''
            }`}
          />
          <button
            type="submit"
            disabled={isProcessing}
            className={`px-4 py-2 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
              isProcessing 
                ? 'bg-indigo-400 text-white cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isProcessing ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : 'Send'}
          </button>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          Examples: "update task #1 to completed", "mark task #2 as incomplete", "change title of task #3 to New Title", "show tasks"
        </div>
      </form>
    </div>
  );
}