export default function HelloPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center overflow-hidden relative">
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600 opacity-20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500 opacity-20 rounded-full blur-3xl animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-fuchsia-600 opacity-10 rounded-full blur-2xl animate-pulse delay-500" />

      {/* Card */}
      <div className="relative z-10 text-center px-8 py-16 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl max-w-2xl w-full mx-4">
        {/* Badge */}
        <span className="inline-block mb-6 px-4 py-1 text-xs font-semibold tracking-widest uppercase text-purple-300 bg-purple-500/20 border border-purple-500/30 rounded-full">
          Vite + React + Tailwind CSS v4
        </span>

        {/* Heading */}
        <h1 className="text-6xl md:text-7xl font-extrabold mb-4 bg-gradient-to-r from-white via-purple-200 to-indigo-300 bg-clip-text text-transparent leading-tight">
          Hello, World! 👋
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed">
          Your project is up and running with{" "}
          <span className="text-purple-300 font-semibold">Tailwind CSS</span>{" "}
          configured and ready to go.
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {["⚡ Vite 7", "⚛️ React 19", "🎨 Tailwind CSS v4"].map((item) => (
            <span
              key={item}
              className="px-5 py-2 rounded-full text-sm font-medium bg-white/10 text-white border border-white/10 hover:bg-white/20 hover:scale-105 transition-all duration-200 cursor-default"
            >
              {item}
            </span>
          ))}
        </div>

        {/* CTA Button */}
        <button className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold text-base shadow-lg shadow-purple-900/50 hover:scale-105 hover:shadow-purple-700/60 transition-all duration-200 active:scale-95">
          Get Started →
        </button>
      </div>
    </div>
  );
}
