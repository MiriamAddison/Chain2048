"use client";

import { Chain2048Game } from "@/components/Chain2048Game";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header Banner */}
      <header className="bg-orange-500 py-8 shadow-lg">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center gap-4">
            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-4xl font-bold bg-gradient-to-br from-blue-500 to-orange-500 bg-clip-text text-transparent">
                2048
              </span>
            </div>
            <div>
              <h1 className="text-5xl font-extrabold text-white text-shadow tracking-tight">
                Chain2048
              </h1>
              <p className="text-white text-lg mt-1 font-medium">
                Encrypted Blockchain Gaming Experience
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <Chain2048Game />
      </div>

      {/* Footer */}
      <footer className="bg-gray-100 mt-20 py-6 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-600 text-sm">
            Powered by FHEVM • Fully Encrypted Blockchain Technology
          </p>
        </div>
      </footer>
    </main>
  );
}

