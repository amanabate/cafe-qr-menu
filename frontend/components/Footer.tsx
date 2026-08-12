'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Instagram,
  Facebook,
  Twitter,
  MessageSquare,
  User,
  ExternalLink,
  Loader2,
  Sparkles,
  Share2
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';

interface FooterProps {
  onOpenMenu: () => void;
  onOpenLocation: () => void;
  theme: 'dark' | 'light';
}

export const Footer: React.FC<FooterProps> = ({
  onOpenMenu,
  onOpenLocation,
  theme,
}) => {
  const { t } = useLanguage();

  // Contact Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage(t('contact.errorMsg') || 'Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    // Simulate API submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setFormData({ name: '', email: '', message: '' });

      // Auto-reset success message after 6 seconds
      setTimeout(() => {
        setSubmitted(false);
      }, 6000);
    }, 1200);
  };

  const socialLinks = [
    {
      name: 'Instagram',
      handle: '@artisancafe_eth',
      url: 'https://instagram.com',
      icon: Instagram,
      color: 'hover:text-pink-500 hover:border-pink-500/50 hover:bg-pink-500/10',
    },
    {
      name: 'Facebook',
      handle: 'Artisan Café Ethiopia',
      url: 'https://facebook.com',
      icon: Facebook,
      color: 'hover:text-blue-500 hover:border-blue-500/50 hover:bg-blue-500/10',
    },
    {
      name: 'Twitter',
      handle: '@artisancafe',
      url: 'https://twitter.com',
      icon: Twitter,
      color: 'hover:text-sky-400 hover:border-sky-400/50 hover:bg-sky-400/10',
    },
    {
      name: 'Telegram',
      handle: 't.me/artisancafe',
      url: 'https://t.me',
      icon: Share2,
      color: 'hover:text-blue-400 hover:border-blue-400/50 hover:bg-blue-400/10',
    },
  ];

  return (
    <footer
      id="contact"
      className={`relative border-t transition-colors ${
        theme === 'dark'
          ? 'bg-[#0E0A09] border-amber-900/30 text-zinc-300'
          : 'bg-[#FAF6F0] border-amber-200 text-zinc-800'
      }`}
    >
      {/* Decorative Top Accent Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />

      {/* Main Section Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
        
        {/* Contact Us Header & Welcoming Description */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('footer.contactTitle') || 'Contact Us'}</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-amber-500 tracking-tight uppercase">
            {t('contact.welcomeTitle') || 'CONTACT US!'}
          </h2>

          <p className={`text-sm sm:text-base leading-relaxed ${
            theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'
          }`}>
            {t('contact.welcomeDesc') ||
              'We’re here to help! Please share more details with us so we can assist you better.'}
          </p>
        </div>

        {/* 2-Column Section: Form + Google Maps & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Column A: Contact Form (5/12) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={`lg:col-span-5 p-6 sm:p-8 rounded-3xl border shadow-xl backdrop-blur-sm relative overflow-hidden ${
              theme === 'dark'
                ? 'bg-[#18120F]/90 border-amber-500/20 shadow-black/50'
                : 'bg-white border-amber-200 shadow-amber-900/5'
            }`}
          >
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-amber-500/15">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-amber-500">
                  {t('contact.formTitle') || 'Send Us a Message'}
                </h3>
                <p className="text-xs text-zinc-500">
                  {t('footer.copyright') || 'We usually respond within a few hours.'}
                </p>
              </div>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-center space-y-3"
              >
                <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
                <p className="font-bold text-base text-emerald-300">
                  {t('contact.successMsg') ||
                    'Thank you! Your message has been sent successfully. We will get back to you shortly.'}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
                    {errorMessage}
                  </div>
                )}

                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-500/90 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{t('contact.nameLabel') || 'Your Name'}</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('contact.namePlaceholder') || 'e.g. Abebe Bikila'}
                    className={`w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all ${
                      theme === 'dark'
                        ? 'bg-zinc-900/80 border-amber-900/40 text-white placeholder-zinc-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                        : 'bg-zinc-50 border-amber-200 text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                    }`}
                  />
                </div>

                {/* Email Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-500/90 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t('contact.emailLabel') || 'Email Address'}</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('contact.emailPlaceholder') || 'e.g. abebe@example.com'}
                    className={`w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all ${
                      theme === 'dark'
                        ? 'bg-zinc-900/80 border-amber-900/40 text-white placeholder-zinc-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                        : 'bg-zinc-50 border-amber-200 text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                    }`}
                  />
                </div>

                {/* Message Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-amber-500/90 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t('contact.messageLabel') || 'Message'}</span>
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={
                      t('contact.messagePlaceholder') ||
                      'How can we assist you today? Tell us about your feedback or inquiry...'
                    }
                    className={`w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all resize-none ${
                      theme === 'dark'
                        ? 'bg-zinc-900/80 border-amber-900/40 text-white placeholder-zinc-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                        : 'bg-zinc-50 border-amber-200 text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500'
                    }`}
                  />
                </div>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t('contact.sending') || 'SENDING...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 stroke-[2.5]" />
                      <span>{t('contact.sendBtn') || 'SEND'}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>

          {/* Column B: Google Maps Location & Business Info (7/12) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Embedded Google Maps Box */}
            <div
              className={`rounded-3xl border overflow-hidden shadow-xl flex flex-col ${
                theme === 'dark'
                  ? 'bg-[#18120F] border-amber-500/20'
                  : 'bg-white border-amber-200'
              }`}
            >
              {/* Map Header */}
              <div className="p-4 sm:p-5 flex items-center justify-between border-b border-amber-500/15">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm sm:text-base text-amber-500">
                      {t('contact.locationTitle') || 'Visit Our Café'}
                    </h3>
                    <p className="text-[11px] text-zinc-500">
                      Bole Road, Coffee District, Addis Ababa, Ethiopia
                    </p>
                  </div>
                </div>

                <a
                  href="https://maps.google.com/?q=Bole+Road+Addis+Ababa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-zinc-950 font-bold text-xs transition-colors cursor-pointer"
                >
                  <span>{t('contact.getDirections') || 'Open in Google Maps'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Google Maps iFrame */}
              <div className="relative h-64 sm:h-72 w-full bg-zinc-950 overflow-hidden">
                <iframe
                  title="Artisan Cafe Location Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.548981580216!2d38.7865241!3d9.0131458!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b8506161a0a55%3A0xe5a3639922e96499!2sBole%20Rd%2C%20Addis%20Ababa!5e0!3m2!1sen!2set!4v1716900000000!5m2!1sen!2set"
                  width="100%"
                  height="100%"
                  style={{ border: 0, filter: theme === 'dark' ? 'invert(90%) hue-rotate(180deg) contrast(100%)' : 'none' }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Quick Info Badges Grid */}
              <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-amber-500/15">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                  <div className="text-xs">
                    <p className="font-bold text-amber-500">Address</p>
                    <p className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}>
                      124 Coffee House Lane, Bole Road, Addis Ababa
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                  <div className="text-xs">
                    <p className="font-bold text-amber-500">Phone</p>
                    <p className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}>
                      +251 91 123 4567
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                  <div className="text-xs">
                    <p className="font-bold text-amber-500">Opening Hours</p>
                    <p className={theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}>
                      Mon - Sun: 7am - 10pm
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Media Links Card */}
            <div
              className={`p-6 rounded-3xl border shadow-xl space-y-4 ${
                theme === 'dark'
                  ? 'bg-[#18120F] border-amber-500/20'
                  : 'bg-white border-amber-200'
              }`}
            >
              <div className="space-y-1">
                <h4 className="font-display font-bold text-base text-amber-500">
                  {t('contact.socialTitle') || 'Follow Us & Connect'}
                </h4>
                <p className="text-xs text-zinc-500">
                  {t('contact.socialSubtitle') ||
                    'Join our coffee community on social media for daily specials and events.'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-3 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-2 group cursor-pointer ${
                        theme === 'dark'
                          ? 'bg-zinc-900/80 border-amber-900/30 text-zinc-300'
                          : 'bg-zinc-50 border-amber-200 text-zinc-700'
                      } ${social.color}`}
                    >
                      <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 group-hover:scale-110 transition-transform">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold">{social.name}</p>
                        <p className="text-[10px] text-zinc-500 truncate max-w-[100px]">
                          {social.handle}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="pt-8 border-t border-amber-500/15 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          {/* Brand & Tagline */}
          <div className="space-y-1">
            <p className="font-display text-2xl font-black text-amber-500 tracking-tight">
              Artisan Café
            </p>
            <p className="text-xs text-zinc-500 max-w-sm">
              {t('footer.brandDescription') ||
                'Your modern artisanal coffee experience. Savor organic brews, handcrafted pastries, and instant digital ordering at your table.'}
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-wider text-amber-500/80">
            <button
              onClick={onOpenMenu}
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              {t('nav.menu') || 'Menu'}
            </button>
            <button
              onClick={onOpenLocation}
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              {t('nav.location') || 'Location'}
            </button>
            <a
              href="#contact"
              className="hover:text-amber-400 transition-colors cursor-pointer"
            >
              {t('footer.contactTitle') || 'Contact Us'}
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Artisan Café. {t('footer.rightsReserved')}
          </p>
        </div>

      </div>
    </footer>
  );
};
