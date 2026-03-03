import React, { useState, useEffect } from 'react';
import { analyzeJournalEntry, MoodAnalysis, findLocalCounsellors } from './services/geminiService';
import { BookOpen, MapPin, Sparkles, Heart, Search, Loader2, Calendar, ChevronRight, Bell, Clock, ThumbsUp, ThumbsDown, CheckCircle2, Wind, Play, Zap, Sun } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const MINDFULNESS_EXERCISES = [
  {
    id: 1,
    title: "4-7-8 Breathing",
    duration: "5 min",
    category: "Anxious",
    description: "A powerful technique to calm the nervous system and reduce stress.",
    icon: Wind,
    color: "bg-blue-50 text-blue-600"
  },
  {
    id: 2,
    title: "Self-Compassion Break",
    duration: "10 min",
    category: "Sad",
    description: "A gentle exercise to acknowledge your pain and treat yourself with kindness.",
    icon: Heart,
    color: "bg-rose-50 text-rose-600"
  },
  {
    id: 3,
    title: "5-4-3-2-1 Grounding",
    duration: "7 min",
    category: "Overwhelmed",
    description: "Reconnect with the present moment using your five senses.",
    icon: Zap,
    color: "bg-amber-50 text-amber-600"
  },
  {
    id: 4,
    title: "Gratitude Walk",
    duration: "15 min",
    category: "Happy",
    description: "Enhance your positive mood by noticing things you're thankful for.",
    icon: Sun,
    color: "bg-emerald-50 text-emerald-600"
  }
];

export default function App() {
  const [entry, setEntry] = useState('');
  const [analysis, setAnalysis] = useState<MoodAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [counsellors, setCounsellors] = useState<{ text: string; places: any[] } | null>(null);
  const [isSearchingCounsellors, setIsSearchingCounsellors] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [reminderTime, setReminderTime] = useState(localStorage.getItem('reminderTime') || '20:00');
  const [isReminderEnabled, setIsReminderEnabled] = useState(localStorage.getItem('isReminderEnabled') === 'true');
  const [techniqueFeedback, setTechniqueFeedback] = useState<Record<number, 'up' | 'down' | null>>({});
  const [counsellorFeedback, setCounsellorFeedback] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    localStorage.setItem('reminderTime', reminderTime);
    localStorage.setItem('isReminderEnabled', String(isReminderEnabled));
  }, [reminderTime, isReminderEnabled]);

  useEffect(() => {
    if (!isReminderEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      if (currentTime === reminderTime) {
        if ("Notification" in window) {
          if (Notification.permission === "granted") {
            new Notification("MindEase Reminder", {
              body: "Time for your daily reflection. How are you feeling?",
            });
          }
        }
      }
    };

    const interval = setInterval(checkReminder, 60000);
    return () => clearInterval(interval);
  }, [isReminderEnabled, reminderTime]);

  const toggleReminder = async () => {
    if (!isReminderEnabled) {
      if ("Notification" in window) {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          setIsReminderEnabled(true);
        } else {
          alert("Please enable notifications to set reminders.");
        }
      } else {
        alert("Notifications are not supported in this browser.");
      }
    } else {
      setIsReminderEnabled(false);
    }
  };

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      });
    }
  }, []);

  const handleAnalyze = async () => {
    if (!entry.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeJournalEntry(entry);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFindHelp = async () => {
    if (!location) {
      alert("Please enable location access to find nearby counsellors.");
      return;
    }
    setIsSearchingCounsellors(true);
    try {
      const result = await findLocalCounsellors(location.lat, location.lng);
      setCounsellors(result);
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsSearchingCounsellors(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="px-6 py-12 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl md:text-6xl serif font-medium mb-4 tracking-tight">MindEase</h1>
          <p className="text-sage-600 text-lg max-w-md mx-auto">
            A safe space for students to reflect, understand their emotions, and find support.
          </p>
        </motion.div>
      </header>

      <main className="max-w-4xl mx-auto px-6 space-y-12">
        {/* Reminder Settings */}
        <section className="bg-sage-100/50 rounded-3xl p-6 border border-sage-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={cn(
              "p-3 rounded-2xl transition-colors",
              isReminderEnabled ? "bg-sage-800 text-white" : "bg-white text-sage-400"
            )}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sage-800">Daily Reminder</h3>
              <p className="text-sm text-sage-500">Get a nudge to journal every day</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {isReminderEnabled && (
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-sage-200">
                <Clock className="w-4 h-4 text-sage-400" />
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="bg-transparent border-none focus:ring-0 text-sage-800 font-medium p-0"
                />
              </div>
            )}
            <button
              onClick={toggleReminder}
              className={cn(
                "px-6 py-2 rounded-xl font-bold transition-all",
                isReminderEnabled 
                  ? "bg-sage-200 text-sage-800 hover:bg-sage-300" 
                  : "bg-sage-800 text-white hover:bg-sage-700 shadow-md"
              )}
            >
              {isReminderEnabled ? "Disable" : "Enable Reminders"}
            </button>
          </div>
        </section>

        {/* Journal Section */}
        <section className="bg-white rounded-[32px] p-8 shadow-sm border border-sage-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-sage-100 rounded-full">
              <BookOpen className="w-5 h-5 text-sage-600" />
            </div>
            <h2 className="text-2xl serif font-semibold">Daily Reflection</h2>
            <span className="ml-auto text-sm text-sage-600 font-medium">
              {format(new Date(), 'MMMM do, yyyy')}
            </span>
          </div>
          
          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="How are you feeling today? What's on your mind regarding studies, friends, or life?"
            className="w-full h-48 p-6 bg-sage-50 rounded-2xl border-none focus:ring-2 focus:ring-sage-200 resize-none text-lg leading-relaxed placeholder:text-sage-400"
          />
          
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !entry.trim()}
              className={cn(
                "flex items-center gap-2 px-8 py-3 rounded-full font-medium transition-all",
                isAnalyzing || !entry.trim() 
                  ? "bg-sage-100 text-sage-400 cursor-not-allowed" 
                  : "bg-sage-800 text-white hover:bg-sage-600 shadow-lg shadow-sage-800/20"
              )}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Mood
                </>
              )}
            </button>
          </div>
        </section>

        {/* Analysis Result */}
        <AnimatePresence>
          {analysis && (
            <div className="space-y-12">
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid md:grid-cols-3 gap-6"
              >
                {/* Mood Card */}
                <div className="md:col-span-1 bg-white rounded-[32px] p-8 shadow-sm border border-sage-100 flex flex-col items-center justify-center text-center">
                  <div className="relative w-32 h-32 mb-4">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-sage-100"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={364.4}
                        strokeDashoffset={364.4 - (364.4 * analysis.score) / 10}
                        className="text-sage-600 transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-sage-800">{analysis.score}</span>
                      <span className="text-xs text-sage-400 uppercase tracking-widest">Score</span>
                    </div>
                  </div>
                  <h3 className="text-2xl serif font-semibold text-sage-800">{analysis.mood}</h3>
                  <p className="text-sm text-sage-500 mt-1">Detected Mood</p>
                </div>

                {/* Insights & Techniques */}
                <div className="md:col-span-2 bg-white rounded-[32px] p-8 shadow-sm border border-sage-100 space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Heart className="w-4 h-4 text-rose-400" />
                      <h3 className="text-sm uppercase tracking-widest font-semibold text-sage-400">Insights</h3>
                    </div>
                    <p className="text-lg text-sage-700 leading-relaxed italic serif">
                      "{analysis.summary}"
                    </p>
                  </div>

                  <div className="pt-6 border-t border-sage-100">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm uppercase tracking-widest font-semibold text-sage-400">Suggested Techniques</h3>
                    </div>
                    <div className="grid gap-3">
                      {analysis.techniques.map((tech, i) => (
                        <div key={i} className="flex items-start gap-3 p-4 bg-sage-50 rounded-2xl group hover:bg-sage-100 transition-colors">
                          <div className="mt-1 w-5 h-5 rounded-full bg-white flex items-center justify-center text-xs font-bold text-sage-600 shadow-sm">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sage-700 font-medium">{tech}</p>
                            <div className="mt-2 flex items-center gap-3">
                              <button 
                                onClick={() => setTechniqueFeedback(prev => ({ ...prev, [i]: 'up' }))}
                                className={cn(
                                  "p-1.5 rounded-lg transition-all",
                                  techniqueFeedback[i] === 'up' ? "bg-sage-800 text-white" : "text-sage-400 hover:bg-sage-200"
                                )}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => setTechniqueFeedback(prev => ({ ...prev, [i]: 'down' }))}
                                className={cn(
                                  "p-1.5 rounded-lg transition-all",
                                  techniqueFeedback[i] === 'down' ? "bg-rose-100 text-rose-600" : "text-sage-400 hover:bg-sage-200"
                                )}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                              {techniqueFeedback[i] && (
                                <span className="text-[10px] font-bold text-sage-400 uppercase tracking-widest flex items-center gap-1">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Feedback Saved
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Guided Mindfulness Section */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-sage-800 text-white rounded-full">
                      <Wind className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl serif font-semibold">Mindfulness Library</h2>
                  </div>
                  <span className="text-xs font-bold text-sage-400 uppercase tracking-widest">
                    Tailored for {analysis.mood}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {MINDFULNESS_EXERCISES.map((ex) => {
                    const isRecommended = analysis.mood.toLowerCase().includes(ex.category.toLowerCase()) || 
                                        ex.category.toLowerCase().includes(analysis.mood.toLowerCase());
                    
                    return (
                      <div 
                        key={ex.id} 
                        className={cn(
                          "p-6 rounded-[32px] border transition-all group relative overflow-hidden",
                          isRecommended 
                            ? "bg-white border-sage-800 ring-1 ring-sage-800 shadow-xl shadow-sage-800/5" 
                            : "bg-white border-sage-100 opacity-60 hover:opacity-100"
                        )}
                      >
                        {isRecommended && (
                          <div className="absolute top-0 right-0 bg-sage-800 text-white px-4 py-1 rounded-bl-2xl text-[10px] font-bold uppercase tracking-widest">
                            Recommended
                          </div>
                        )}
                        <div className="flex items-start gap-4">
                          <div className={cn("p-4 rounded-2xl", ex.color)}>
                            <ex.icon className="w-6 h-6" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-bold text-sage-800 text-lg">{ex.title}</h4>
                              <span className="text-xs font-medium text-sage-400">{ex.duration}</span>
                            </div>
                            <p className="text-sm text-sage-600 leading-relaxed mb-4">
                              {ex.description}
                            </p>
                            <button className="flex items-center gap-2 text-sm font-bold text-sage-800 group-hover:gap-3 transition-all">
                              <Play className="w-4 h-4 fill-current" />
                              Start Exercise
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            </div>
          )}
        </AnimatePresence>

        {/* Counsellor Search Section */}
        <section className="bg-sage-800 rounded-[40px] p-10 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-md">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-sage-200" />
                  <span className="text-xs uppercase tracking-[0.2em] font-bold text-sage-200">Support Network</span>
                </div>
                <h2 className="text-4xl serif font-medium mb-4">Need professional help?</h2>
                <p className="text-sage-200/80 leading-relaxed">
                  Sometimes we need a little extra guidance. We can help you find verified counsellors and support centers in your local area.
                </p>
              </div>
              
              <button
                onClick={handleFindHelp}
                disabled={isSearchingCounsellors}
                className="bg-white text-sage-800 px-8 py-4 rounded-full font-bold flex items-center gap-3 hover:bg-sage-100 transition-all shadow-xl shadow-black/20"
              >
                {isSearchingCounsellors ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Find Local Support
                  </>
                )}
              </button>
            </div>

            {/* Counsellor Results */}
            <AnimatePresence>
              {counsellors && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-12 pt-12 border-t border-white/10"
                >
                  <div className="grid gap-8">
                    <div className="prose prose-invert max-w-none text-sage-100 leading-relaxed text-lg">
                      <ReactMarkdown>
                        {counsellors.text}
                      </ReactMarkdown>
                    </div>
                    
                    {counsellors.places.length > 0 && (
                      <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 gap-4">
                          {counsellors.places.map((chunk: any, i: number) => (
                            chunk.maps && (
                              <a
                                key={i}
                                href={chunk.maps.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white/5 border border-white/10 p-5 rounded-3xl hover:bg-white/10 transition-all group flex items-center justify-between"
                              >
                                <div>
                                  <h4 className="font-semibold text-white mb-1 group-hover:text-sage-200 transition-colors">
                                    {chunk.maps.title || "View on Maps"}
                                  </h4>
                                  <p className="text-xs text-sage-300">Verified Professional</p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-sage-400 group-hover:translate-x-1 transition-transform" />
                              </a>
                            )
                          ))}
                        </div>
                        
                        <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10">
                          <div>
                            <h4 className="font-medium text-white">Were these recommendations helpful?</h4>
                            <p className="text-sm text-sage-300">Your feedback helps us improve our suggestions.</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => setCounsellorFeedback('up')}
                              className={cn(
                                "p-3 rounded-2xl transition-all flex items-center gap-2",
                                counsellorFeedback === 'up' ? "bg-white text-sage-800" : "bg-white/10 text-white hover:bg-white/20"
                              )}
                            >
                              <ThumbsUp className="w-4 h-4" />
                              {counsellorFeedback === 'up' && <span className="text-xs font-bold">Yes</span>}
                            </button>
                            <button 
                              onClick={() => setCounsellorFeedback('down')}
                              className={cn(
                                "p-3 rounded-2xl transition-all flex items-center gap-2",
                                counsellorFeedback === 'down' ? "bg-rose-500 text-white" : "bg-white/10 text-white hover:bg-white/20"
                              )}
                            >
                              <ThumbsDown className="w-4 h-4" />
                              {counsellorFeedback === 'down' && <span className="text-xs font-bold">No</span>}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Abstract background elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-sage-600/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-sage-400/10 rounded-full blur-3xl -ml-48 -mb-48"></div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-sage-200 py-12 px-6 text-center">
        <p className="text-sage-400 text-sm font-medium">
          MindEase is an AI support tool and not a replacement for professional medical advice.
          <br />
          In case of emergency, please contact your local emergency services immediately.
        </p>
      </footer>
    </div>
  );
}
