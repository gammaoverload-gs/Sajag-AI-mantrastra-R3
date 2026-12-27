import { createClient } from '@supabase/supabase-js'

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || '').trim()
const supabaseKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const supabase =
  supabaseUrl && supabaseKey && /^https?:\/\//i.test(supabaseUrl)
    ? createClient(supabaseUrl, supabaseKey)
    : null

let supabaseAuthRejected = false

function isAuthError(error) {
  if (!error) return false
  const msg = String(error.message || '').toLowerCase()
  return error.status === 401 || msg.includes('invalid api key') || msg.includes('jwt')
}

function makeSampleBoard(limit = 15) {
  const sample = FALLBACK_LEADERBOARD.slice(0, limit).map((row) => ({ ...row }))
  sample.isSample = true
  return sample
}

const FALLBACK_LEADERBOARD = [
  { id: '1', player_name: 'Aarav_EE', cyber_iq: 940, wallet_saved: 25000, rank_title: 'Zero-Trust Pro', top_weakness: 'none' },
  { id: '2', player_name: 'Diya_CSE', cyber_iq: 875, wallet_saved: 22500, rank_title: 'Scam Hunter', top_weakness: 'urgency' },
  { id: '3', player_name: 'Rohan_IT', cyber_iq: 810, wallet_saved: 19000, rank_title: 'Firewall', top_weakness: 'greed' },
  { id: '4', player_name: 'Sneha_ECE', cyber_iq: 740, wallet_saved: 17500, rank_title: 'Firewall', top_weakness: 'fear' },
]

export async function fetchLeaderboard(limit = 15) {
  if (!supabase || supabaseAuthRejected) {
    return makeSampleBoard(limit)
  }
  try {
    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .order('cyber_iq', { ascending: false })
      .limit(limit)

    if (error || !data?.length) {
      if (isAuthError(error)) supabaseAuthRejected = true
      return makeSampleBoard(limit)
    }
    return data
  } catch {
    return makeSampleBoard(limit)
  }
}

export async function pushScore({ playerName, cyberIq, walletSaved, rankTitle, topWeakness }) {
  if (!supabase || supabaseAuthRejected) return { ok: false, fallback: true }
  try {
    const { data, error } = await supabase
      .from('leaderboard')
      .insert([
        {
          player_name: playerName || 'Anonymous_Agent',
          cyber_iq: cyberIq,
          wallet_saved: walletSaved,
          rank_title: rankTitle,
          top_weakness: topWeakness,
        },
      ])
      .select()

    if (error) {
      if (isAuthError(error)) {
        supabaseAuthRejected = true
        return { ok: false, fallback: true }
      }
      console.error('pushScore error:', error)
      return { ok: false, error }
    }
    return { ok: true, data: data[0] }
  } catch (error) {
    return { ok: false, error }
  }
}

export async function fetchCommunityTraps(limit = 20) {
  if (!supabase || supabaseAuthRejected) return []
  try {
    const { data, error } = await supabase
      .from('community_traps')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !data) {
      if (isAuthError(error)) supabaseAuthRejected = true
      return []
    }

    return data.map((row) => ({
      id: row.id,
      category: row.category,
      triggerType: row.trigger_type,
      senderName: row.sender_name,
      messageText: row.message_text,
      redFlags: row.red_flags || [],
      walletRisk: row.wallet_risk,
      defensiveTip: row.defensive_tip,
    }))
  } catch {
    return []
  }
}

export async function saveCommunityTrap(trap) {
  if (!supabase || supabaseAuthRejected) return { ok: false, fallback: true }
  try {
    const { data, error } = await supabase
      .from('community_traps')
      .insert([
        {
          category: trap.category || 'campus',
          trigger_type: trap.triggerType || 'urgency',
          sender_name: trap.senderName || 'Unknown Sender',
          message_text: trap.messageText,
          red_flags: trap.redFlags || [],
          wallet_risk: trap.walletRisk || 5000,
          defensive_tip: trap.defensiveTip || 'Verify independently before clicking any link.',
        },
      ])
      .select()

    if (error) {
      if (isAuthError(error)) {
        supabaseAuthRejected = true
        return { ok: false, fallback: true }
      }
      console.error('saveCommunityTrap error:', error)
      return { ok: false, error }
    }
    return { ok: true, data: data[0] }
  } catch (error) {
    return { ok: false, error }
  }
}
