'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Gamepad2,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Upload,
  Sparkles,
  Layers,
  Globe,
  Clock,
  Check,
  Image as ImageIcon,
  Link as LinkIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';

interface Event {
  _id: string;
  title: string;
}

const CATEGORIES = [
  'Science',
  'Trivia',
  'Music',
  'History',
  'Geography',
  'Pop Culture',
  'Gaming',
  'Art',
  'General',
];

const PRESET_QUIZ_COVERS = [
  {
    label: 'Space',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
  },
  {
    label: 'Technology',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
  },
  {
    label: 'Music',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
  },
  {
    label: 'Sports',
    url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80',
  },
  {
    label: 'World',
    url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80',
  },
];

export default function CreateQuizPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingEvents, setIsFetchingEvents] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [quizImageMode, setQuizImageMode] = useState<'upload' | 'url'>('upload');
  const quizCoverFileRef = useRef<HTMLInputElement>(null);

  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    category: 'Trivia',
    author: 'Eventeev Staff',
    thumbnail: '',
    level: 'Med',
    isTemplate: true,
    eventId: '',
    questions: [
      {
        text: '',
        mediaUrl: '',
        type: 'Quiz',
        options: ['', '', '', ''],
        correctAnswer: [0],
        points: 1000,
        timeLimit: 20,
      },
    ],
  });

  useEffect(() => {
    let ignore = false;
    const fetchEvents = async () => {
      try {
        const eventsData = await api
          .get<{ events: Event[] }>('/admin/events')
          .catch(() => ({ events: [] }));
        if (!ignore) {
          setEvents(eventsData.events || []);
        }
      } catch {
        if (!ignore) {
          setEvents([]);
        }
      } finally {
        if (!ignore) {
          setIsFetchingEvents(false);
        }
      }
    };

    fetchEvents();
    return () => {
      ignore = true;
    };
  }, []);

  const handleQuizCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setNewQuiz((prev) => ({ ...prev, thumbnail: dataUrl }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleQuestionImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file for the question.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setNewQuiz((prev) => {
        const updated = [...prev.questions];
        updated[index] = { ...updated[index], mediaUrl: dataUrl };
        return { ...prev, questions: updated };
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveQuestionImage = (index: number) => {
    setNewQuiz((prev) => {
      const updated = [...prev.questions];
      updated[index] = { ...updated[index], mediaUrl: '' };
      return { ...prev, questions: updated };
    });
  };

  const handleAddQuestion = () => {
    setNewQuiz((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          text: '',
          mediaUrl: '',
          type: 'Quiz',
          options: ['', '', '', ''],
          correctAnswer: [0],
          points: 1000,
          timeLimit: 20,
        },
      ],
    }));
  };

  const handleRemoveQuestion = (index: number) => {
    if (newQuiz.questions.length <= 1) return;
    setNewQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuiz.title.trim()) {
      setError('Please enter a quiz title.');
      return;
    }
    if (!newQuiz.isTemplate && !newQuiz.eventId) {
      setError('Please select an event or mark as a Platform Template.');
      return;
    }

    for (let i = 0; i < newQuiz.questions.length; i++) {
      const q = newQuiz.questions[i];
      if (!q.text.trim()) {
        setError(`Please enter a prompt for Question #${i + 1}.`);
        return;
      }
      for (let o = 0; o < q.options.length; o++) {
        if (!q.options[o].trim()) {
          setError(`Please fill in all options for Question #${i + 1}.`);
          return;
        }
      }
    }

    try {
      setIsLoading(true);
      const payload = {
        ...newQuiz,
        thumbnail:
          newQuiz.thumbnail ||
          'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
        eventId: newQuiz.isTemplate ? null : newQuiz.eventId,
        questions: newQuiz.questions.map((q) => ({
          text: q.text,
          mediaUrl: q.mediaUrl ? q.mediaUrl : undefined,
          type: q.type || 'Quiz',
          options: q.options,
          correctAnswer: q.correctAnswer,
          points: q.points || 1000,
          timeLimit: q.timeLimit || 20,
        })),
      };

      await api.post('/admin/games/quizzes', payload);
      setSuccess('New quiz challenge launched successfully!');
      setTimeout(() => {
        router.push('/games');
      }, 1200);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create game.';
      setError(message);
      setTimeout(() => setError(null), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200 max-w-5xl">
      {/* Toast Notification */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-20 right-8 z-50 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 font-semibold text-xs border ${
              error
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{error || success}</span>
            <button
              onClick={() => {
                setError(null);
                setSuccess(null);
              }}
              className="ml-2 hover:opacity-70 cursor-pointer"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/games"
            className="p-2 bg-[#F7F9FB] hover:bg-black/[0.06] rounded-xl text-[#1C1C1C] transition-colors"
            title="Back to Games"
          >
            <ArrowLeft size={17} strokeWidth={1.75} />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs text-black/40">
              <Link href="/games" className="hover:text-[#1C1C1C] transition-colors">
                Games
              </Link>
              <span>/</span>
              <span className="text-[#1C1C1C] font-medium">Create Quiz</span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
              <h1 className="text-lg sm:text-xl font-semibold text-[#1C1C1C] tracking-tight">
                Create Quiz Challenge
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFF1E6] text-orange-700">
                Interactive Game
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Link
            href="/games"
            className="px-4 py-2 rounded-xl bg-[#F7F9FB] hover:bg-black/[0.06] text-xs font-medium text-[#1C1C1C] transition-colors"
          >
            Cancel
          </Link>
          <button
            onClick={handleCreateQuiz}
            disabled={isLoading}
            className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Gamepad2 size={14} />}
            <span>Deploy Quiz</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleCreateQuiz} className="space-y-6">
        {/* Section 1: Quiz Title & Cover Artwork */}
        <div className="p-6 rounded-2xl bg-[#F7F9FB] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFF1E6] text-orange-600 flex items-center justify-center">
                <ImageIcon size={15} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1C1C1C]">
                  Quiz Title & Cover Artwork
                </h3>
                <p className="text-xs text-black/40">
                  Add a title and visual artwork to brand your game challenge.
                </p>
              </div>
            </div>
            {newQuiz.thumbnail && (
              <span className="text-[10px] font-semibold text-emerald-800 bg-[#E2F5EA] px-2.5 py-1 rounded-full flex items-center gap-1">
                <Check size={11} /> Cover Attached
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="text-xs text-black/50 block mb-1.5">
                  Quiz Title <span className="text-orange-600">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Lagos Tech Quiz & Trivia Championship"
                  value={newQuiz.title}
                  onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                  className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-4 py-2.5 text-xs font-medium text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-black/50 block mb-1.5">Category</label>
                  <select
                    value={newQuiz.category}
                    onChange={(e) => setNewQuiz({ ...newQuiz, category: e.target.value })}
                    className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none cursor-pointer transition-colors"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-black/50 block mb-1.5">Author Attribution</label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah J. or Eventeev Staff"
                    value={newQuiz.author}
                    onChange={(e) => setNewQuiz({ ...newQuiz, author: e.target.value })}
                    className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-2.5 text-xs text-[#1C1C1C] outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Cover Image Controls */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-black/50">Quiz Cover Image</label>
                  <div className="flex items-center gap-1 bg-white border border-black/[0.06] p-0.5 rounded-lg text-[10px]">
                    <button
                      type="button"
                      onClick={() => setQuizImageMode('upload')}
                      className={`px-2.5 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                        quizImageMode === 'upload'
                          ? 'bg-orange-600 text-white'
                          : 'text-black/60 hover:text-[#1C1C1C]'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuizImageMode('url')}
                      className={`px-2.5 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                        quizImageMode === 'url'
                          ? 'bg-orange-600 text-white'
                          : 'text-black/60 hover:text-[#1C1C1C]'
                      }`}
                    >
                      Image URL
                    </button>
                  </div>
                </div>

                {quizImageMode === 'upload' ? (
                  <div className="flex items-center gap-2">
                    <input
                      ref={quizCoverFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleQuizCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => quizCoverFileRef.current?.click()}
                      className="flex-grow bg-white hover:bg-[#FFF1E6]/40 border border-dashed border-black/20 hover:border-orange-500 rounded-xl px-4 py-2.5 text-xs font-medium text-[#1C1C1C] hover:text-orange-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload size={14} className="text-orange-600" />
                      <span>
                        {newQuiz.thumbnail
                          ? 'Change Cover Image File'
                          : 'Choose Image File from Computer'}
                      </span>
                    </button>
                    {newQuiz.thumbnail && (
                      <button
                        type="button"
                        onClick={() => setNewQuiz({ ...newQuiz, thumbnail: '' })}
                        className="p-2.5 text-black/40 hover:text-rose-600 bg-white border border-black/[0.06] rounded-xl cursor-pointer"
                        title="Clear cover image"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex-grow flex items-center gap-1.5 bg-white border border-black/[0.06] focus-within:border-orange-500/50 rounded-xl px-3.5 py-2 transition-colors">
                      <LinkIcon size={14} className="text-black/35 shrink-0" />
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/… or paste image URL"
                        value={newQuiz.thumbnail}
                        onChange={(e) => setNewQuiz({ ...newQuiz, thumbnail: e.target.value })}
                        className="w-full text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none bg-transparent"
                      />
                    </div>
                    {newQuiz.thumbnail && (
                      <button
                        type="button"
                        onClick={() => setNewQuiz({ ...newQuiz, thumbnail: '' })}
                        className="p-2.5 text-black/40 hover:text-rose-600 bg-white border border-black/[0.06] rounded-xl cursor-pointer"
                        title="Clear cover image"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-[11px] text-black/40">Presets:</span>
                  {PRESET_QUIZ_COVERS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNewQuiz({ ...newQuiz, thumbnail: preset.url })}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white hover:bg-[#FFF1E6] hover:text-orange-700 border border-black/[0.06] text-black/65 transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Cover Card */}
            <div className="lg:col-span-5 h-full flex flex-col">
              <label className="text-xs text-black/50 block mb-1.5">Live Artwork Preview</label>
              <div className="relative rounded-2xl overflow-hidden border border-black/[0.06] bg-white aspect-4/3 flex items-center justify-center group">
                {newQuiz.thumbnail ? (
                  <>
                    <img
                      src={newQuiz.thumbnail}
                      alt="Quiz Cover"
                      className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-4 text-white">
                      <span className="text-[10px] font-semibold text-white bg-orange-600 px-2.5 py-0.5 rounded-md w-fit mb-1">
                        {newQuiz.category}
                      </span>
                      <p className="text-sm font-semibold line-clamp-1 leading-snug text-white">
                        {newQuiz.title || 'Untitled Quiz Challenge'}
                      </p>
                      <p className="text-[11px] text-white/75">
                        By {newQuiz.author || 'Eventeev Staff'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNewQuiz({ ...newQuiz, thumbnail: '' })}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                      title="Remove cover"
                    >
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <div className="p-6 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF1E6] text-orange-600 mx-auto flex items-center justify-center mb-2">
                      <ImageIcon size={22} />
                    </div>
                    <p className="text-xs font-semibold text-[#1C1C1C]">No Cover Attached</p>
                    <p className="text-[11px] text-black/40 mt-1 max-w-[200px] mx-auto">
                      Upload an image file or pick a preset to brand your quiz banner
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Scope & Target Association */}
        <div className="p-6 rounded-2xl bg-[#F7F9FB] space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-black/[0.06]">
            <div className="w-8 h-8 rounded-xl bg-[#EDEEFC] text-[#1C1C1C] flex items-center justify-center">
              <Globe size={15} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#1C1C1C]">Scope & Description</h3>
              <p className="text-xs text-black/40">
                Choose whether this quiz is a platform-wide template or linked to an event.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => setNewQuiz({ ...newQuiz, isTemplate: !newQuiz.isTemplate })}
              className={`p-4 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between ${
                newQuiz.isTemplate
                  ? 'bg-[#FFF1E6]/80 border-orange-300'
                  : 'bg-white border-black/[0.06] hover:border-black/15'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#1C1C1C] flex items-center gap-1.5">
                  <Globe
                    size={14}
                    className={newQuiz.isTemplate ? 'text-orange-600' : 'text-black/40'}
                  />
                  <span>Platform Template</span>
                </p>
                <p className="text-[11px] text-black/50 mt-0.5">
                  Makes this quiz available in the Featured Quizzes library for all organizers.
                </p>
              </div>
              <input
                type="checkbox"
                checked={newQuiz.isTemplate}
                onChange={(e) => setNewQuiz({ ...newQuiz, isTemplate: e.target.checked })}
                className="w-4 h-4 accent-orange-600 rounded cursor-pointer shrink-0 ml-3"
              />
            </div>

            {!newQuiz.isTemplate ? (
              <div>
                <label className="text-xs text-black/50 block mb-1.5">
                  Bind to Specific Event <span className="text-orange-600">*</span>
                </label>
                <select
                  required={!newQuiz.isTemplate}
                  value={newQuiz.eventId}
                  disabled={isFetchingEvents}
                  onChange={(e) => setNewQuiz({ ...newQuiz, eventId: e.target.value })}
                  className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-3.5 py-3 text-xs text-[#1C1C1C] outline-none cursor-pointer disabled:opacity-50"
                >
                  <option value="">
                    {isFetchingEvents
                      ? 'Loading active events…'
                      : 'Select an event from registry…'}
                  </option>
                  {events.map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-dashed border-black/15 bg-white/60 flex items-center gap-2 text-black/45 text-xs">
                <Layers size={15} />
                <span>Global Template mode enabled — no event binding required.</span>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs text-black/50 block mb-1.5">Quiz Description</label>
            <textarea
              rows={2}
              placeholder="Short description or guidelines for players…"
              value={newQuiz.description}
              onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
              className="w-full bg-white border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-4 py-2.5 text-xs text-[#1C1C1C] placeholder:text-black/30 outline-none resize-none transition-colors"
            />
          </div>
        </div>

        {/* Section 3: Questions & Media Builder */}
        <div className="p-6 rounded-2xl bg-[#F7F9FB] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#E6F1FD] text-[#1C1C1C] flex items-center justify-center">
                <Gamepad2 size={15} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1C1C1C]">
                  Questions & Media ({newQuiz.questions.length})
                </h3>
                <p className="text-xs text-black/40">
                  Each question can have its own visual image, answer choices, and timer.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddQuestion}
              className="px-3.5 py-2 rounded-xl bg-[#FFF1E6] hover:bg-orange-100 text-xs font-medium text-orange-700 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={14} /> Add Question
            </button>
          </div>

          <div className="space-y-4">
            {newQuiz.questions.map((q, qIndex) => (
              <div
                key={qIndex}
                className="p-5 rounded-2xl bg-white border border-black/[0.06] space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 shrink-0 pt-1">
                    <span className="w-7 h-7 rounded-xl bg-orange-600 text-white text-xs font-semibold flex items-center justify-center tabular-nums">
                      {qIndex + 1}
                    </span>
                  </div>

                  <div className="flex-grow">
                    <input
                      required
                      type="text"
                      placeholder={`Enter Question #${qIndex + 1} prompt…`}
                      value={q.text}
                      onChange={(e) => {
                        const updated = [...newQuiz.questions];
                        updated[qIndex].text = e.target.value;
                        setNewQuiz({ ...newQuiz, questions: updated });
                      }}
                      className="w-full bg-[#F7F9FB] border border-black/[0.06] focus:border-orange-500/50 rounded-xl px-4 py-2.5 text-xs font-medium text-[#1C1C1C] placeholder:text-black/30 outline-none transition-colors"
                    />
                  </div>

                  {newQuiz.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIndex)}
                      className="text-black/35 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      title="Remove this question"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                {/* Question Image */}
                <div className="p-3.5 rounded-xl bg-[#F7F9FB] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <ImageIcon size={14} className="text-orange-600" />
                      <span className="text-xs font-medium text-[#1C1C1C]">
                        Question {qIndex + 1} Image
                      </span>
                      {q.mediaUrl ? (
                        <span className="text-[10px] font-semibold text-emerald-800 bg-[#E2F5EA] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check size={10} /> Attached
                        </span>
                      ) : (
                        <span className="text-[10px] text-black/40 bg-white px-2 py-0.5 rounded-full">
                          Optional
                        </span>
                      )}
                    </div>

                    {q.mediaUrl && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestionImage(qIndex)}
                        className="text-[11px] font-medium text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={11} /> Remove
                      </button>
                    )}
                  </div>

                  {q.mediaUrl ? (
                    <div className="flex items-center gap-3.5 bg-white p-3 rounded-xl border border-black/[0.06]">
                      <div className="w-24 h-16 rounded-xl overflow-hidden bg-[#F7F9FB] shrink-0">
                        <img
                          src={q.mediaUrl}
                          alt={`Question ${qIndex + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-grow min-w-0">
                        <p className="text-xs font-medium text-[#1C1C1C] truncate">
                          {q.mediaUrl.startsWith('data:')
                            ? 'Custom image uploaded from device'
                            : q.mediaUrl}
                        </p>
                        <p className="text-[11px] text-black/40 mt-0.5">
                          Displayed above options while answering.
                        </p>
                      </div>
                      <div className="shrink-0">
                        <label
                          htmlFor={`q-file-${qIndex}`}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#F7F9FB] hover:bg-black/[0.06] text-[#1C1C1C] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Upload size={12} />
                          <span>Replace</span>
                        </label>
                        <input
                          id={`q-file-${qIndex}`}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleQuestionImageUpload(qIndex, e)}
                          className="hidden"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <div className="sm:col-span-5">
                        <label
                          htmlFor={`q-file-${qIndex}`}
                          className="w-full h-10 bg-white hover:bg-[#FFF1E6]/40 border border-dashed border-black/20 hover:border-orange-500 rounded-xl px-3 text-xs font-medium text-[#1C1C1C] hover:text-orange-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Upload size={13} className="text-orange-600" />
                          <span>Upload Image File</span>
                        </label>
                        <input
                          id={`q-file-${qIndex}`}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleQuestionImageUpload(qIndex, e)}
                          className="hidden"
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <div className="flex items-center gap-2 bg-white border border-black/[0.06] focus-within:border-orange-500/50 rounded-xl px-3 h-10 transition-colors">
                          <LinkIcon size={13} className="text-black/35 shrink-0" />
                          <input
                            type="text"
                            placeholder="Or paste image URL (https://…)…"
                            value={q.mediaUrl || ''}
                            onChange={(e) => {
                              const updated = [...newQuiz.questions];
                              updated[qIndex].mediaUrl = e.target.value;
                              setNewQuiz({ ...newQuiz, questions: updated });
                            }}
                            className="w-full text-xs outline-none bg-transparent text-[#1C1C1C] placeholder:text-black/30"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Options */}
                <div className="space-y-1.5">
                  <label className="text-xs text-black/45 block">
                    Answer Options (Select the correct answer)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIndex) => (
                      <div
                        key={optIndex}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 border transition-colors ${
                          q.correctAnswer[0] === optIndex
                            ? 'bg-[#E2F5EA]/80 border-emerald-300'
                            : 'bg-[#F7F9FB] border-black/[0.06]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`correct-${qIndex}`}
                          checked={q.correctAnswer[0] === optIndex}
                          onChange={() => {
                            const updated = [...newQuiz.questions];
                            updated[qIndex].correctAnswer = [optIndex];
                            setNewQuiz({ ...newQuiz, questions: updated });
                          }}
                          className="accent-emerald-600 cursor-pointer w-4 h-4 shrink-0"
                          title="Mark as correct answer"
                        />
                        <input
                          required
                          type="text"
                          placeholder={`Option ${optIndex + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const updated = [...newQuiz.questions];
                            updated[qIndex].options[optIndex] = e.target.value;
                            setNewQuiz({ ...newQuiz, questions: updated });
                          }}
                          className="w-full text-xs font-medium outline-none bg-transparent text-[#1C1C1C] placeholder:text-black/30"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Time Limit & Points Settings */}
                <div className="flex items-center justify-between pt-2 border-t border-black/[0.06] text-xs text-black/50">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Clock size={13} className="text-black/35" />
                      <span>Time Limit:</span>
                      <select
                        value={q.timeLimit || 20}
                        onChange={(e) => {
                          const updated = [...newQuiz.questions];
                          updated[qIndex].timeLimit = Number(e.target.value);
                          setNewQuiz({ ...newQuiz, questions: updated });
                        }}
                        className="bg-[#F7F9FB] border border-black/[0.06] rounded-lg px-2.5 py-1 font-medium text-[#1C1C1C] outline-none cursor-pointer"
                      >
                        <option value={10}>10 seconds</option>
                        <option value={15}>15 seconds</option>
                        <option value={20}>20 seconds</option>
                        <option value={30}>30 seconds</option>
                        <option value={60}>60 seconds</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <Sparkles size={13} className="text-black/35" />
                      <span>Score Value:</span>
                      <select
                        value={q.points || 1000}
                        onChange={(e) => {
                          const updated = [...newQuiz.questions];
                          updated[qIndex].points = Number(e.target.value);
                          setNewQuiz({ ...newQuiz, questions: updated });
                        }}
                        className="bg-[#F7F9FB] border border-black/[0.06] rounded-lg px-2.5 py-1 font-medium text-[#1C1C1C] outline-none cursor-pointer"
                      >
                        <option value={500}>500 pts</option>
                        <option value={1000}>1,000 pts</option>
                        <option value={1500}>1,500 pts</option>
                        <option value={2000}>2,000 pts</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Action Card */}
        <div className="bg-[#F7F9FB] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="hidden sm:flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#FFF1E6] text-orange-600 flex items-center justify-center">
              <Gamepad2 size={16} />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#1C1C1C] truncate max-w-sm">
                {newQuiz.title || 'Untitled Quiz'}
              </p>
              <p className="text-[11px] text-black/40">
                {newQuiz.category} • {newQuiz.questions.length} Question
                {newQuiz.questions.length > 1 ? 's' : ''} •{' '}
                {newQuiz.isTemplate ? 'Platform Template' : 'Event Quiz'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <Link
              href="/games"
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-black/60 hover:bg-black/[0.04] transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Gamepad2 size={14} />
              )}
              <span>Deploy Quiz Challenge</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
