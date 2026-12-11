import CosmicBackground from '@/components/ui/CosmicBackground'

export default function LoadingScreen() {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center relative overflow-hidden bg-sky-500">
      <CosmicBackground variant="day-sky" />

      <div className="text-center relative z-10 px-6">
        <div className="text-6xl mb-4 animate-bounce drop-shadow-lg">🪐🚀</div>
        <h1 className="text-3xl font-extrabold text-white mb-2 drop-shadow">
          Tasaf Kids
        </h1>
        <p className="text-sky-50 font-medium mb-8">
          Menyiapkan galaksi petualangan...
        </p>

        <div className="flex gap-2 justify-center mb-8">
          <div className="w-2.5 h-2.5 bg-amber-300 rounded-full animate-pulse" />
          <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse delay-100" />
          <div className="w-2.5 h-2.5 bg-cyan-200 rounded-full animate-pulse delay-200" />
        </div>

        <p className="text-sky-100 text-sm font-semibold">
          Siap menjelajah?
        </p>
      </div>
    </div>
  )
}
