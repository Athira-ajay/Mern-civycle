import React from 'react'
import Navbar from '../../Components/Common/Navbar'
import Hero from '../../Components/Common/Hero'
import HowItWorks from '../../Components/Common/HowItWorks'
import Services from '../../Components/Common/Services'
import CallToAction from '../../Components/Common/CallToAction'
import Footer from '../../Components/Common/Footer'



function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <HowItWorks/>
      <Services/>
      <CallToAction/>
      <Footer/>

    </>
  )
}

export default Home
