// src/pages/Welcome.tsx
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Cloud, Sun, Droplets, Map, Cog, Shield, Moon } from "lucide-react";

export default function Welcome() {
  const navigate = useNavigate();

  const features = [
    { title: "Real‑time Weather", desc: "Current, hourly & 7‑day forecasts.", Icon: Sun },
    { title: "Favorites Sync", desc: "Pin cities across devices.", Icon: Cloud },
    { title: "Smart History", desc: "Revisit recent locations instantly.", Icon: Droplets },
    { title: "Interactive Map", desc: "Explore live conditions.", Icon: Map },
    { title: "Personalized Settings", desc: "Make it yours.", Icon: Cog },
    { title: "Secure Auth", desc: "Email/Google + verification.", Icon: Shield },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 flex items-center justify-center">
      {/* Background gradient + overlay */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#B9E6FF_0%,#FFFFFF_100%)] dark:bg-[linear-gradient(180deg,#0b1220_0%,#0b1220_30%,#0f172a_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/60 to-transparent dark:from-slate-900/60" />
      </div>

      {/* Floating clouds / sun */}
      <motion.div
        className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-white/40 blur-2xl"
        animate={{ x: [0, 20, 0], y: [0, 10, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-24 right-10 h-10 w-10 text-yellow-400"
        animate={{ rotate: [0, 15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sun className="h-10 w-10" />
      </motion.div>
      <motion.div
        className="absolute top-24 left-10 h-10 w-10 text-slate-400"
        animate={{ rotate: [0, -15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        <Moon className="h-10 w-10" />
      </motion.div>

      {/* Content */}
      <div className="relative w-full max-w-6xl py-16">
        {/* Brand simplified: only text + tagline */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-6 sm:mb-8 md:mb-10">
          <h1 className="mx-auto w-fit text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-cyan-500 to-emerald-400 p-3 sm:p-4">
            SkyCast
          </h1>
          <p className="mt-2 sm:mt-3 text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-300">Your weather, your way.</p>
        </motion.div>

        {/* CTA primary + secondary */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <motion.button
            onClick={() => navigate("/login")}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="relative px-8 sm:px-10 py-3 sm:py-4 text-base sm:text-lg md:text-xl font-semibold rounded-xl text-white shadow-2xl focus:outline-none focus:ring-2 focus:ring-cyan-400
                       bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-500 bg-[length:200%_200%] animate-[pulse_2s_ease-in-out_infinite]"
          >
            <span className="absolute inset-0 rounded-xl bg-white/20 blur opacity-0 group-hover:opacity-100 transition" />
            Get Started
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const el = document.getElementById("features");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-6 sm:px-8 py-2.5 sm:py-3 text-sm sm:text-base font-medium rounded-xl bg-white/70 dark:bg-white/10 text-slate-800 dark:text-slate-100 backdrop-blur border border-white/40 hover:bg-white/90 dark:hover:bg-white/20"
          >
            Explore Features
          </motion.button>
        </div>

        {/* Waves + Features inside the wave */}
        <div id="features" className="relative mt-20 ">
          <motion.svg className="w-full -mt-4 " viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg"
            animate={{ y: [0, 10, 0] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} aria-hidden>
            <path d="M0 70C200 120 320 30 520 70C760 120 920 0 1160 70C1280 100 1360 60 1440 70V120H0V70Z" fill="currentColor" className="text-white/50 dark:text-slate-800/50"/>
          </motion.svg>

          {/* Wave body container */}
          <div className="relative -mt-8 rounded-3xl overflow-hidden">
            <div className="bg-gradient-to-b from-white to-sky-50 dark:from-slate-800 dark:to-slate-900">
              <div className="relative px-2 py-10 sm:px-4">
                {/* Decorative small bubbles */}
                <motion.div className="absolute left-6 top-6 h-2 w-2 rounded-full bg-sky-300/70" animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute right-10 top-10 h-2 w-2 rounded-full bg-emerald-300/70" animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute left-12 top-20 h-1.5 w-1.5 rounded-full bg-cyan-300/70" animate={{ y: [0, -10, 0], x: [0, 2, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute left-24 top-12 h-2.5 w-2.5 rounded-full bg-sky-200/70" animate={{ y: [0, -12, 0], x: [0, -3, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute right-20 top-6 h-1.5 w-1.5 rounded-full bg-emerald-200/70" animate={{ y: [0, -7, 0], x: [0, 3, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute right-8 top-24 h-3 w-3 rounded-full bg-cyan-200/70" animate={{ y: [0, -14, 0], x: [0, -2, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
                <motion.div className="absolute left-1/2 top-8 h-2 w-2 rounded-full bg-sky-300/60" animate={{ y: [0, -9, 0] }} transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }} />

                {/* Features grid inside the wave */}
                <motion.section variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}
                  className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 scroll-mt-24">
                  {features.map(({ title, desc, Icon }, i) => (
                    <motion.div key={i} variants={item} whileHover={{ y: -4, scale: 1.01 }}
                      className="group rounded-2xl p-5 bg-white/90 dark:bg-white/[0.08] backdrop-blur border border-white/70 dark:border-white/[0.1] shadow-sm hover:shadow-lg transition-all">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-emerald-100 dark:from-slate-700 dark:to-slate-600 text-sky-700 dark:text-emerald-300">
                          <Icon className="h-5 w-5" />
                        </span>
                        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{desc}</p>
                    </motion.div>
                  ))}
                </motion.section>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="mt-10 text-xs text-slate-600 dark:text-slate-400 text-center">
          Ready to dive in? Click Get Started to sign in and personalize SkyCast.
        </div>
      </div>

      {/* Subtle background personality elements */}
      <motion.div className="absolute bottom-10 left-8 text-sky-400/60" animate={{ x: [0, 8, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
        <Cloud className="h-8 w-8" />
      </motion.div>
      <motion.div className="absolute bottom-16 right-10 text-emerald-400/60" animate={{ y: [0, -6, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}>
        <Droplets className="h-7 w-7" />
      </motion.div>
    </div>
  );
}
