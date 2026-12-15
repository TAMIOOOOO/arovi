import aroviMainLogo from '../assets/logo/aroviMainLogo.png'
import '/src/css/Header.css'
function Logo(){
    return(
        <>
            <div id='Logo'>
                        <img src={aroviMainLogo} alt=""  height={50}/>
                    <div className='logoNameDesc'> 
                        <h3 className='mainBrand'>
                            Arovi 
                            <br/>Engineering</h3>
                        <p className='desc'>Electrical Design And Building Services</p>
                    </div>
            </div>
        </>
    )
}

export default Logo