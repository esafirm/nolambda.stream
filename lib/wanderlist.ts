import fs from 'fs'
import path from 'path'
import { load } from 'js-yaml'

export interface Place {
  name: string
  code: string
}

export interface TravelPhoto {
  url: string
  caption: string
  location: string
}

export interface VisitedData {
  world: string[]
  indonesia: string[]
}

export interface Member {
  name: string
  avatar?: string
  visited: VisitedData
  planned?: VisitedData
  photos?: TravelPhoto[]
}

const directory = path.join(process.cwd(), 'data', 'wanderlist')

const readYaml = (...file: string[]) => load(fs.readFileSync(path.join(directory, ...file), 'utf8'))

// Build time only, it reads the files in data/wanderlist
export function getWanderlist() {
  return {
    nations: (readYaml('world_nations.yaml') as Place[]) || [],
    provinces: (readYaml('indonesia_provinces.yaml') as Place[]) || [],
    members: fs
      .readdirSync(path.join(directory, 'members'))
      .filter((file) => file.endsWith('.yaml'))
      .map((file) => readYaml('members', file) as Member),
  }
}
