import { useEffect, useState } from 'react'
import Logo from './logo'
import '/src/css/Header.css'

// href = the id of the section on the page to scroll to
const headerItems = [
    { label: "HOME",     href: "#home" },
    { label: "ABOUT",    href: "#about" },
    { label: "SERVICES", href: "#services" },
    { label: "PROJECTS", href: "#projectArea" },
    { label: "CONTACT",  href: "#contactSection" },
]

type Theme = 'light' | 'dark'

function getInitialTheme(): Theme {
    try {
        const saved = localStorage.getItem('theme')
        if (saved === 'light' || saved === 'dark') return saved
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function ThemeToggle() {
    const [theme, setTheme] = useState<Theme>(getInitialTheme)

    useEffect(() => {
        document.documentElement.dataset.theme = theme
        try { localStorage.setItem('theme', theme) } catch {}
    }, [theme])

    const next = theme === 'dark' ? 'light' : 'dark'
    return (
        <button
            className='themeToggle'
            aria-label={`Switch to ${next} mode`}
            title={`Switch to ${next} mode`}
            onClick={() => setTheme(next)}
        >
            <svg className='iconMoon' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' />
            </svg>
            <svg className='iconSun' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <circle cx='12' cy='12' r='4' />
                <path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' />
            </svg>
        </button>
    )
}

function Headers(){
    const [open, setOpen] = useState(false)

    return(
        <>
        <header id='Header'>
            <Logo></Logo>
            <Container open={open} onNavigate={() => setOpen(false)} />
            <ThemeToggle />
            <button
                className={`menuToggle${open ? ' open' : ''}`}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls='mainNav'
                onClick={() => setOpen(o => !o)}
            >
                <span></span><span></span><span></span>
            </button>
        </header>
        </>
    )
}

function Container({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
    return(
        <nav id='mainNav' className={open ? 'open' : ''}>
            <ul className='Header-Container'>
                {headerItems.map((item) => (
                    <li key={item.href}>
                        <a href={item.href} onClick={onNavigate}>{item.label}</a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

export default Headers