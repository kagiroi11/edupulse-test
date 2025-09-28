'use client'

import Chatbot from '@/app/components/Chatbot'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'
import { BookOpen, Brain, Heart, Target } from 'lucide-react'
import React, { useState } from 'react'

export default function AIAssistantPage() {
  const [selectedMode, setSelectedMode] = useState('smart_guidance');
  const modeOptions = [
    {
      key: 'smart_guidance',
      label: 'Smart Guidance',
      icon: <Brain className="h-5 w-5 text-purple-500" />,
      desc: 'Get personalized study strategies and techniques tailored to your learning style and goals.'
    },
    {
      key: 'emotional_support',
      label: 'Emotional Support',
      icon: <Heart className="h-5 w-5 text-red-500" />,
      desc: 'Manage stress, build confidence, and maintain motivation with empathetic AI counseling.'
    },
    {
      key: 'goal_tracking',
      label: 'Goal Tracking',
      icon: <Target className="h-5 w-5 text-green-500" />,
      desc: 'Set academic goals and receive ongoing support to stay on track with your studies.'
    },
    {
      key: 'study_resources',
      label: 'Study Resources',
      icon: <BookOpen className="h-5 w-5 text-blue-500" />,
      desc: 'Access proven study methods, time management tips, and productivity techniques.'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Study Mentor
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get personalized guidance, study tips, and emotional support from your AI mentor. 
            Choose your preferred mode and start chatting!
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Mode Selector Boxes */}
          <div className="lg:col-span-1 space-y-6">
            {modeOptions.map((mode) => (
              <div
                key={mode.key}
                className={`cursor-pointer rounded-xl p-5 border transition-all duration-150 shadow-sm flex flex-col gap-2 ${
                  selectedMode === mode.key 
                    ? 'bg-blue-500 text-white shadow-lg border-blue-500' 
                    : 'bg-white text-gray-900 border-gray-200 hover:shadow-md'
                }`}
                onClick={() => setSelectedMode(mode.key)}
                role="button"
                tabIndex={0}
              >
                <div className="flex items-center gap-2 text-lg font-semibold">
                  {mode.icon}
                  {mode.label}
                </div>
                <div className="text-sm mt-1">
                  {mode.desc}
                </div>
              </div>
            ))}
          </div>

          {/* Chatbot */}
          <div className="lg:col-span-2">
            <Chatbot 
              className="h-fit" 
              maxHeight="h-[600px]"
              mode={selectedMode}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500">
          <p className="text-sm">
            Built with Next.js, Flask, and Google Gemini AI • 
            Always here to support your academic journey 📚✨
          </p>
        </div>
      </div>
    </div>
  )
}
