'use client'
import { useEffect, useState } from 'react'
import Portal from './Portal'
export default function ClientPortal(){const [ready,set]=useState(false);useEffect(()=>set(true),[]);return ready?<Portal/>:<p className="pub">Жүктелуде…</p>}
