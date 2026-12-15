import '/src/css/servicessect.css'

type Service = {
    title: string;
    description: string;
}

// matches the "Service Required" options in the contact form
const services: Service[] = [
    {
        title: "Electrical System Design",
        description: "Complete electrical plans and layouts for commercial, industrial, and building projects."
    },
    {
        title: "Electrical Design and Build",
        description: "One team from design to installation, so the plan is the system you get on site."
    },
    {
        title: "Electrical Load Assessment",
        description: "Load calculations and analysis to size your system correctly and plan for growth."
    },
    {
        title: "Electrical Load Balancing",
        description: "Redistributing loads across phases and circuits for efficiency and stable operation."
    },
    {
        title: "Electrical Troubleshooting",
        description: "Finding and fixing faults, outages, and recurring problems in existing systems."
    },
    {
        title: "Electrical Rectification",
        description: "Correcting non-compliant or faulty installations to meet safety standards."
    },
    {
        title: "Electrical Design Review",
        description: "An independent check of your electrical plans for safety, compliance, and efficiency."
    }
]

function ServicesSection() {
    return (
        <section id="services">
            <div className="servicesHeader">
                <span className="servicesEyebrow">Our Services</span>
                <h1>Electrical engineering, from plan to power-on.</h1>
                <p>
                    Whether you are starting a new build or fixing an existing system,
                    our engineers cover the full electrical scope.
                </p>
            </div>

            <div className="servicesGrid">
                {services.map((item, index) => (
                    <ServiceCard
                        key={item.title}
                        number={String(index + 1).padStart(2, '0')}
                        title={item.title}
                        description={item.description}
                    />
                ))}

                <a className="serviceCard serviceCta" href="#contactSection">
                    <h3>Need something else?</h3>
                    <p>Tell us about your project and we will point you to the right solution.</p>
                    <span className="serviceCtaLink">Talk to our engineers &rarr;</span>
                </a>
            </div>
        </section>
    )
}

type CardProps = {
    number: string;
    title: string;
    description: string;
}

function ServiceCard({ number, title, description }: CardProps) {
    return (
        <div className="serviceCard">
            <span className="serviceNumber">{number}</span>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    )
}

export default ServicesSection