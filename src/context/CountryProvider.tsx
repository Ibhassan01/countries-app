import { ReactNode, useEffect, useState } from 'react'
import { Country } from '@/types/country'
import localData from '@/data.json'
import { CountryContext } from './CountryContext'

type RawLocalCountry = {
    name: string
    nativeName?: string
    topLevelDomain?: string[]
    alpha3Code: string
    capital?: string
    subregion?: string
    region: string
    population: number
    borders?: string[]
    currencies?: { code: string; name: string; symbol?: string }[]
    languages?: { iso639_1?: string; iso639_2?: string; name: string }[]
    flags?: { svg: string; png: string }
    flag?: string
}

const normalizeLocalData = (data: RawLocalCountry[]): Country[] => {
    return data.map((item) => ({
        name: {
            common: item.name,
            official: item.name,
            nativeName: {
                native: {
                    official: item.nativeName || item.name,
                    common: item.nativeName || item.name,
                },
            },
        },
        flags: {
            svg: item.flags?.svg || item.flag || '',
            png: item.flags?.png || item.flag || '',
            alt: `Flag of ${item.name}`,
        },
        population: item.population,
        region: item.region,
        subregion: item.subregion || '',
        capital: item.capital ? [item.capital] : [],
        tld: item.topLevelDomain || [],
        cca3: item.alpha3Code,
        borders: item.borders || [],
        currencies: item.currencies
            ? Object.fromEntries(
                  item.currencies.map((c) => [
                      c.code || c.name,
                      { name: c.name, symbol: c.symbol || '' },
                  ])
              )
            : {},
        languages: item.languages
            ? Object.fromEntries(
                  item.languages.map((l) => [
                      l.iso639_1 || l.iso639_2 || l.name,
                      l.name,
                  ])
              )
            : {},
    })) as unknown as Country[]
}

export const CountryProvider = ({ children }: { children: ReactNode }) => {
    const [countries, setCountries] = useState<Country[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        try {
            setIsLoading(true)
            const formatted = normalizeLocalData(localData as RawLocalCountry[])
            setCountries(formatted)
        } catch (err) {
            console.error('Failed to load country data', err)
            setError('Failed to load country data')
        } finally {
            setIsLoading(false)
        }
    }, [])

    return (
        <CountryContext.Provider value={{ countries, isLoading, error }}>
            {children}
        </CountryContext.Provider>
    )
}