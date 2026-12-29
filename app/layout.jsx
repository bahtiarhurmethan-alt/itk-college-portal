import './globals.css'
import Sw from '../components/Sw'
export const metadata={title:'ITK College — Білім беру порталы'}
export const viewport={width:'device-width',initialScale:1,themeColor:'#ffffff'}
export default function Layout({children}){return <html lang="kk"><body>{children}<Sw/></body></html>}
