import { useEffect, useState } from 'react'
import Icon from './Icon'
import { CARDS } from '../data'
import { fetchServices } from '../api'

export default function ServiceCards({ stage, activeServiceId }) {
  const [services, setServices] = useState([])

  useEffect(() => {
    let isMounted = true
    fetchServices().then((data) => {
      if (!isMounted) return
      if (Array.isArray(data) && data.length > 0) {
        setServices(data)
      } else {
        setServices([])
      }
    })
    return () => { isMounted = false }
  }, [])

  const isAll = stage === 'all'

  // Filter based on selected lifecycle stage or show all
  const currentServices = isAll
    ? services
    : services.filter((s) => s.stage_id === (stage + 1))

  // Fallback to static CARDS if API returns empty
  const displayItems = currentServices.length > 0
    ? currentServices.map((s) => ({
        id: s.id,
        icon: s.icon,
        title: s.title,
        url: s.url,
      }))
    : isAll
    ? Object.values(CARDS).flat().map(([icon, title]) => ({
        id: title,
        icon,
        title,
        url: null,
      }))
    : (CARDS[stage] || []).map(([icon, title]) => ({
        id: title,
        icon,
        title,
        url: null,
      }))

  return (
    <section id='servicecards' key={String(stage)} className="cards xdebug2">
      {displayItems.map((item, i) => (
        <button
          className={`card${activeServiceId === item.id ? ' active' : ''}`}
          key={item.id}
          style={{ '--i': Math.min(i, 8) }}
          onClick={() => item.url && window.open(item.url, '_blank')}
        >
          <span className="tile"><Icon name={item.icon} /></span>
          <b>{item.title}</b>
        </button>
      ))}
    </section>
  )
}
