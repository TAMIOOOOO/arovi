import robiPhoto from '../assets/robi-balboa.png'
import '/src/css/Ownersect.css'

function OwnerSection() {
    return (
        <section id="owner">
            <div className="ownerCard">
                <div className="ownerPhoto">
                    <img
                        src={robiPhoto}
                        alt="Robi Balboa, owner of Arovi Engineering, in a graduation gown holding a clamp meter and a sign about graduating in Electrical Engineering"
                    />
                </div>

                <div className="ownerText">
                    <p className="ownerRole">Owner &amp; Electrical Engineer</p>
                    <h2>Meet Robi Balboa</h2>

                    <p>
                        Robi founded Arovi Engineering after earning his Electrical
                        Engineering degree on his own, with no one else paying for
                        his schooling.
                    </p>
                    <p>
                        He leads every project personally, from the first load
                        calculation to the final installation, so you always deal
                        directly with the engineer responsible for your system.
                    </p>

                    <blockquote>
                        &ldquo;Ako si Robi. Walang nagpaaral, pero grumaduate ng Electrical Engineering.&rdquo;
                    </blockquote>
                </div>
            </div>
        </section>
    )
}

export default OwnerSection