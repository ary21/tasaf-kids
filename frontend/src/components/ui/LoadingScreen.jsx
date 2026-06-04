export default function LoadingScreen() {
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-500 to-purple-600">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">🚀</div>
        <h1 className="text-3xl font-bold text-white mb-2">Tasaf Kids</h1>
        <p className="text-indigo-100 mb-8">Memuat petualangan AR...</p>
        
        <div className="flex gap-1 justify-center mb-8">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-100" />
          <div className="w-2 h-2 bg-white rounded-full animate-pulse delay-200" />
        </div>

        <p className="text-indigo-200 text-sm">Siap untuk petualangan?</p>
      </div>
    </div>
  )
}
