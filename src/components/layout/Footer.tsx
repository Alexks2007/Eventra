import { Link } from 'react-router-dom'
import { BrandMark } from '../ui/BrandMark'

export function Footer() {
  return (
    <footer className="border-t-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandMark tone="light" size="lg" />
            <p className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#092C2B]">
              Your campus.{' '}
              <span className="font-serif italic font-normal">Your scene.</span>
            </p>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#092C2B]/75">
              Centralized campus event discovery, registrations, faculty
              approvals, and TeamUp collaboration for Rajagiri School of
              Engineering &amp; Technology (RSET).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#092C2B]/60">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium">
                <li>
                  <Link to="/explore" className="hover:underline">
                    Explore Events
                  </Link>
                </li>
                <li>
                  <Link to="/organisations" className="hover:underline">
                    Organizations
                  </Link>
                </li>
                <li>
                  <Link to="/venues" className="hover:underline">
                    Campus Venues
                  </Link>
                </li>
                <li>
                  <Link to="/teamup" className="hover:underline">
                    TeamUp Squads
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#092C2B]/60">
                Portals
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium">
                <li>
                  <Link to="/login" className="hover:underline">
                    Sign In / Sign Up
                  </Link>
                </li>
                <li>
                  <Link to="/my-events" className="hover:underline">
                    My Events
                  </Link>
                </li>
                <li>
                  <Link to="/coordinator" className="hover:underline">
                    Coordinator Desk
                  </Link>
                </li>
                <li>
                  <Link to="/faculty" className="hover:underline">
                    Faculty Review
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#092C2B]/60">
                Campus Edition
              </h3>
              <p className="mt-4 text-xs leading-relaxed text-[#092C2B]/70">
                Sample campus event listings are displayed alongside live
                Supabase data when connected.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#092C2B]/15 pt-6 text-xs text-[#092C2B]/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} EVENTRA • RSET Campus Dispatch.</p>
          <span className="inline-flex items-center gap-2 bg-[#092C2B] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C6FF3D]">
            Everything Happening • All In One Place
          </span>
        </div>
      </div>
    </footer>
  )
}
