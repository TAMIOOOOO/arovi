import '/src/css/aboutsect.css'

type Pillar = {
    number: string;
    title: string;
    description: string;
}

const pillars: Pillar[] = [
    {
        number: "01",
        title: "Design",
        description: "Electrical system design, load assessment, and design review built around safety, code compliance, and efficiency."
    },
    {
        number: "02",
        title: "Build",
        description: "Installation and project implementation that follows the plan, from power distribution to lighting."
    },
    {
        number: "03",
        title: "Support",
        description: "Troubleshooting, load balancing, and rectification to keep existing systems reliable."
    }
]

function AboutSection() {
    return (
        <section id="about">
            <div className="aboutInner">
                <div className="aboutText">
                    <span className="aboutEyebrow">About Us</span>
                    <h1>Engineering that keeps your power reliable.</h1>
                    <p>
                        Arovi Engineering is an electrical design and building services
                        firm serving commercial, industrial, and building projects.
                        We work with owners, contractors, and developers to turn
                        electrical requirements into systems that are safe, efficient,
                        and built to last.
                    </p>
                    <p>
                        From the first load calculation to the final installation, our
                        engineers stay close to the project so the design on paper is
                        the system you get on site.
                    </p>
                    <a className="aboutLink" href="#contactSection">Talk to our engineers</a>
                </div>

                <div className="aboutPillars">
                    {pillars.map((item) => (
                        <PillarCard
                            key={item.number}
                            number={item.number}
                            title={item.title}
                            description={item.description}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}

function PillarCard({ number, title, description }: Pillar) {
    return (
        <div className="pillar">
            <span className="pillarNumber">{number}</span>
            <div>
                <h3>{title}</h3>
                <p>{description}</p>
            </div>
        </div>
    )
}

export default AboutSection