import DoodleCard from './components/DoodleCard'
import PotatoAvatar from './components/PotatoAvatar'
import { supabaseConfigured } from './lib/supabase'

export default function App() {
  return (
    <main className="mx-auto max-w-[430px] p-4 space-y-4">
      <h1 className="text-4xl">Potato Streak</h1>
      <DoodleCard>
        <div className="flex items-center gap-4">
          <PotatoAvatar mood="happy" size={120} />
          <div>
            <h2 className="text-2xl">Let's gooo!</h2>
            <p className="text-sm opacity-80">Phase 1 setup is running.</p>
          </div>
        </div>
      </DoodleCard>
      <div className="flex gap-3">
        <PotatoAvatar mood="sad" size={64} />
        <PotatoAvatar mood="flower" size={64} />
        <PotatoAvatar mood="christmas" size={64} />
      </div>
      <p className="text-sm">
        Supabase: {supabaseConfigured ? 'configured ✅' : 'not configured yet (edit .env)'}
      </p>
    </main>
  )
}
