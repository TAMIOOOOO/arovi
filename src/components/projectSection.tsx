import { useEffect, useRef } from 'react'
import '/src/css/Home.css'
import sample1 from '../assets/sampleproj/sample1.jpg'
import sample2 from '../assets/sampleproj/sample2.jpg'
import sample3 from '../assets/sampleproj/sample3.jpg'
import sample4 from '../assets/sampleproj/sample4.jpg'

// Where the two buttons go. Swap for real pages/URLs when you have them,
// e.g. '/projects' or 'https://facebook.com/yourpage'.
const ALL_PROJECTS_HREF = '#projectArea'
const PORTFOLIO_HREF = '#contactSection'

function ProjectSection() {

    const sample = [
        {
            value: "50+",
            title: "Satisfied Clients",
            description: "Clients who trust our engineering solutions."
        },
        {
            value: "100+",
            title: "Electrical Designs Delivered",
            description: "Electrical plans and designs completed."
        },
        {
            value: "10+",
            title: "Industry Sectors Served",
            description: "Different industries supported by our services."
        },
        {
            value: "15+",
            title: "Years in the Industry",
            description: "Years of engineering experience."
        }
    ];

    const sampleProjects: ProjectDetails[] = [
    {
        imgSrc: sample1,
        ProjectName: "Commercial Building Electrical System",
        ProjectDetails: "Electrical planning, system design, and installation for a modern commercial building."
    },
    {
        imgSrc: sample2,
        ProjectName: "Industrial Power Distribution",
        ProjectDetails: "Power distribution system design focused on operational reliability, safety, and efficiency."
    },
    {
        imgSrc: sample3,
        ProjectName: "Residential Electrical Installation",
        ProjectDetails: "Complete electrical layout and installation solutions for a residential development."
    },
    {
        imgSrc: sample4,
        ProjectName: "Lighting and Illumination Design",
        ProjectDetails: "Energy-efficient lighting solutions designed to improve visibility, functionality, and aesthetics."
    }
    ];

    return (
        <div id="projectArea">
            <div className='projectbanner'> 
                {sample.map((item, index) => (
                <ProjectsBoxContainer
                    key={index}
                    value={item.value}
                    title={item.title}
                    description={item.description}
                />
            ))}
            </div>
            <hr style={{marginTop:'1%'}} />
            <div className='Banner2'>
                <h1 style={{textAlign:'center', marginTop:'50px'}}>Real Projects Done by the Best Engineers</h1>
            </div>

            <ProjectsSlider items={sampleProjects} />
            <div className="morebanner">    
                <div className="seemore">
                    <a className="allProjects" href={ALL_PROJECTS_HREF}>Click to see all projects</a>
                    <a className="portfolioReviews" href={PORTFOLIO_HREF}>See full portfolio &amp; reviews</a>
                </div>
            </div>
        </div>
    )
}



// Endless slider: drifts on its own, and can be held and dragged (mouse or touch).
// Let go of a fast drag and it keeps gliding, then settles back into the slow drift.
function ProjectsSlider({ items }: { items: ProjectDetails[] }) {
    const viewRef = useRef<HTMLDivElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const view = viewRef.current!
        const track = trackRef.current!
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
        const AUTO = reduce ? 0 : -45          // px per second, negative = moves left

        let offset = 0, vel = AUTO, half = 0
        let dragging = false, hovering = false, visible = true
        let lastX = 0, lastT = 0, last = performance.now(), raf = 0

        // the list is rendered twice, so one loop = half the track width
        const measure = () => { half = track.scrollWidth / 2 }
        const ro = new ResizeObserver(measure)
        ro.observe(track)
        measure()

        const wrap = () => { if (half > 0) offset = ((offset % half) - half) % half }

        const onDown = (e: PointerEvent) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return
            dragging = true
            vel = 0
            lastX = e.clientX
            lastT = performance.now()
            view.setPointerCapture(e.pointerId)
            view.classList.add('dragging')
        }
        const onMove = (e: PointerEvent) => {
            if (!dragging) return
            const now = performance.now()
            const dt = Math.max((now - lastT) / 1000, 0.008)
            const dx = e.clientX - lastX
            offset += dx
            vel = Math.max(-3000, Math.min(3000, vel * 0.6 + (dx / dt) * 0.4))
            lastX = e.clientX
            lastT = now
        }
        const onUp = () => {
            if (!dragging) return
            dragging = false
            view.classList.remove('dragging')
            if (performance.now() - lastT > 100) vel = 0   // held still before letting go
        }
        const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hovering = true }
        const onLeave = () => { hovering = false }

        view.addEventListener('pointerdown', onDown)
        view.addEventListener('pointermove', onMove)
        view.addEventListener('pointerup', onUp)
        view.addEventListener('pointercancel', onUp)
        view.addEventListener('pointerenter', onEnter)
        view.addEventListener('pointerleave', onLeave)

        // don't animate while scrolled out of view
        const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting })
        io.observe(view)

        const loop = (now: number) => {
            raf = requestAnimationFrame(loop)
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now
            if (!visible) return
            if (!dragging) {
                const target = hovering ? 0 : AUTO      // pause the drift while the mouse is over it
                vel += (target - vel) * Math.min(1, dt * 2.5)
                offset += vel * dt
            }
            wrap()
            track.style.transform = `translate3d(${offset}px,0,0)`
        }
        raf = requestAnimationFrame(loop)

        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
            view.removeEventListener('pointerdown', onDown)
            view.removeEventListener('pointermove', onMove)
            view.removeEventListener('pointerup', onUp)
            view.removeEventListener('pointercancel', onUp)
            view.removeEventListener('pointerenter', onEnter)
            view.removeEventListener('pointerleave', onLeave)
        }
    }, [])

    return (
        <div className="projectsMarquee" ref={viewRef} role="region" aria-label="Sample projects. Drag to browse.">
            <div className="projectsTrack" ref={trackRef}>
                {[...items, ...items].map((item, index) => (
                    <ProjectContainerSamples
                        key={index}
                        imgSrc={item.imgSrc}
                        ProjectName={item.ProjectName}
                        ProjectDetails={item.ProjectDetails}
                        duplicate={index >= items.length}
                    />
                ))}
            </div>
        </div>
    )
}

type ProjectDetails = {
    imgSrc: string;
    ProjectName: string;
    ProjectDetails: string;
}
function ProjectContainerSamples({imgSrc, ProjectName, ProjectDetails, duplicate}: ProjectDetails & { duplicate?: boolean }){
    return(
        <>
        <div className="sampleContainer" aria-hidden={duplicate || undefined}>
            <img src={imgSrc} alt="" draggable={false} />
            <h3>{ProjectName}</h3>
            <p>{ProjectDetails}</p>
        </div>
        </>
    )
}

//project boxes desc template
type BoxTitle = {
    value: string;
    title: string;
    description: string;
}

function ProjectsBoxContainer({ value, title, description }: BoxTitle) {
    return (
        <div className="Projectcontainer">
            <h2>{value}</h2>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    )
}

export default ProjectSection;