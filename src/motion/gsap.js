import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, CustomEase)

// Mismas curvas que --ease-out / --ease-in-out (CSS). CustomEase acepta "x1,y1,x2,y2".
CustomEase.create('out', '0.23,1,0.32,1')
CustomEase.create('inOut', '0.77,0,0.175,1')

export { gsap, ScrollTrigger, SplitText, CustomEase, useGSAP }
