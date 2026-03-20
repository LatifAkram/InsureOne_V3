import { Link } from 'react-router-dom'

interface LogoProps {
  size?: 'sm' | 'md'
  linkTo?: string
  hideText?: boolean
  variant?: 'default' | 'sidebar'
}

export default function Logo({ size = 'md', linkTo = '/', hideText = false }: LogoProps) {
  /* Collapsed — shield icon only */
  if (hideText) {
    return (
      <Link to={linkTo} className="flex items-center justify-center shrink-0">
        <div className="w-9 h-9 rounded-xl bg-htc-primary flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white">
            <path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" fill="currentColor" fillOpacity="0.9" />
            <path d="M12 6l-4 2.5v5L12 16l4-2.5v-5L12 6z" fill="white" fillOpacity="0.3" />
          </svg>
        </div>
      </Link>
    )
  }

  const textSize = size === 'sm' ? 'text-[15px]' : 'text-lg'

  /* Expanded — InsureOne text + powered by HTC below */
  return (
    <Link to={linkTo} className="flex items-center gap-2.5 shrink-0">
      <div className="w-8 h-8 rounded-lg bg-htc-primary flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5 text-white">
          <path d="M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" fill="currentColor" fillOpacity="0.9" />
          <path d="M12 6l-4 2.5v5L12 16l4-2.5v-5L12 6z" fill="white" fillOpacity="0.3" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold ${textSize} tracking-tight whitespace-nowrap`}>
          Insure<span className="text-htc-primary">One</span>
        </span>
        <span className="text-[8px] text-text-light font-medium tracking-wider mt-0.5">
          POWERED BY HTC
        </span>
      </div>
    </Link>
  )
}
