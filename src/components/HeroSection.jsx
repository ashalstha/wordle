import './HeroSection.css'
import { useNavigate } from 'react-router-dom'


const HeroSection = () => {
  const navigate = useNavigate()
  return (
    <section className="hero">

      <h1>Guess the word.</h1>

      <p>Six attempts. Five letters. One hidden word.</p>

      <button onClick={()=>{navigate('./game')}} className="play-btn">
        PLAY NOW
      </button>

    </section>
  )
}

export default HeroSection