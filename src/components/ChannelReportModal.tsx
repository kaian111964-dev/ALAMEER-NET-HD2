import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, AlertTriangle, Mail, MessageSquare } from 'lucide-react';

interface ChannelReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  channelName: string;
  streamUrl: string;
}

export default function ChannelReportModal({ isOpen, onClose, channelName, streamUrl }: ChannelReportModalProps) {
  const [userName, setUserName] = useState('');
  const [issueDetails, setIssueDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const getReportText = () => {
    return `🚨 بلاغ عن قناة لا تعمل 🚨
-----------------------------
اسم القناة: ${channelName}
رابط البث المستخدم: ${streamUrl || 'غير محدد'}
اسم المبلّغ: ${userName || 'زائر الملكي نت'}
تفاصيل المشكلة: ${issueDetails || 'البث لا يعمل أو يواجه تقطيعاً مستمراً'}`;
  };

  const handleSendWhatsApp = () => {
    const text = encodeURIComponent(getReportText());
    window.open(`https://wa.me/967778215553?text=${text}`, '_blank');
    onClose();
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(`بلاغ عن عطل في قناة: ${channelName}`);
    const body = encodeURIComponent(getReportText());
    window.open(`mailto:abdualhamid100@gmail.com?subject=${subject}&body=${body}`, '_blank');
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ duration: 0.25 }}
          className="bg-slate-900 border border-red-500/30 rounded-3xl w-full max-w-md overflow-hidden shadow-[0_20px_50px_rgba(239,68,68,0.2)] text-right flex flex-col max-h-[95vh]"
          dir="rtl"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/40 via-slate-900 to-red-950/40 border-b border-white/5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
              <h3 className="text-sm sm:text-base font-black text-white">إرسال بلاغ عن قناة لا تعمل</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 hover:text-white text-gray-400 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content - Scrollable if content overflows */}
          <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            {/* Warning Note */}
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-bold leading-relaxed">
              يرجى كتابة بعض التفاصيل للمساعدة في إصلاح البث في أسرع وقت ممكن. شكراً لتعاونكم!
            </div>

            {/* Form Fields */}
            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5 mr-1">اسم القناة المتأثرة</label>
                <input
                  type="text"
                  value={channelName}
                  disabled
                  className="w-full p-3 bg-gray-950 border border-white/5 rounded-xl text-gray-300 font-bold outline-none cursor-not-allowed opacity-80"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5 mr-1">اسمك (اختياري)</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="w-full p-3 bg-gray-950 border border-white/5 rounded-xl text-white outline-none focus:border-red-500 transition-all text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5 mr-1">تفاصيل المشكلة (اختياري)</label>
                <textarea
                  value={issueDetails}
                  onChange={(e) => setIssueDetails(e.target.value)}
                  placeholder="مثال: البث يعطي شاشة سوداء، أو القناة متوقفة تماماً..."
                  rows={3}
                  className="w-full p-3 bg-gray-950 border border-white/5 rounded-xl text-white outline-none focus:border-red-500 transition-all text-xs sm:text-sm resize-none"
                />
              </div>
            </div>

            {/* Call to Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={handleSendWhatsApp}
                className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>الإرسال عبر واتساب</span>
              </button>

              <button
                onClick={handleSendEmail}
                className="py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/10 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>الإرسال عبر البريد</span>
              </button>
            </div>
          </div>

          {/* Modal Footer with Close Button */}
          <div className="p-4 bg-slate-950/40 border-t border-white/5 flex items-center justify-end shrink-0">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-extrabold text-xs transition-all cursor-pointer border border-white/5"
            >
              إغلاق وإلغاء البلاغ
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
