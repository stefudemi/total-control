import { describe, expect, it } from 'vitest'
import { duracionLinda, fechaDe, fechaLinda, horaDe, inicioISO, sumarDias } from '../utils/fechas'

describe('fechas', () => {
  it('suma días cruzando fin de mes y de año', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(sumarDias('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('arma el instante con zona horaria argentina', () => {
    expect(inicioISO('2026-12-14', '18:30')).toBe('2026-12-14T18:30:00-03:00')
  })

  it('muestra hora y fecha en horario argentino sin importar la zona del navegador', () => {
    const iso = '2026-12-15T01:30:00Z' // 22:30 del día anterior en Argentina
    expect(horaDe(iso)).toBe('22:30')
    expect(fechaDe(iso)).toBe('2026-12-14')
  })

  it('formatea fecha y duración', () => {
    expect(fechaLinda('2026-12-14')).toBe('14/12/2026')
    expect(duracionLinda(90)).toBe('1 h 30 min')
    expect(duracionLinda(60)).toBe('1 h')
    expect(duracionLinda(30)).toBe('30 min')
  })
})
