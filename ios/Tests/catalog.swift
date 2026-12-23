// Run from app/ alongside Sonexo/OfflineCatalog.swift. Pass --benchmark for timings.
import Foundation

@main
struct CatalogChecks {
    // The original per-song filter is the reference for locale-aware matching.
    static func reference(_ albums: [CatalogAlbum], _ query: String) -> [(CatalogAlbum, [Int])] {
        let terms = query.split(whereSeparator: \.isWhitespace)
        return albums.compactMap { album in
            let indices = album.tracks.indices.filter { i in
                let entry = "\(album.artist) \(album.title) \(album.tracks[i])"
                return terms.allSatisfy { entry.localizedStandardContains(String($0)) }
            }
            return indices.isEmpty ? nil : (album, indices)
        }
    }

    static func main() async throws {
        let url = URL(fileURLWithPath: "src/data/catalog.json")
        let source = try JSONDecoder().decode([CatalogAlbum].self, from: Data(contentsOf: url))
        let catalog = OfflineCatalog(url: url)
        guard case .unavailable = await OfflineCatalog(url: nil).page(for: ""),
              case let .albums(albums, count) = await catalog.page(for: " \n\t ") else {
            fatalError("Missing or unfiltered catalog state is incorrect")
        }
        precondition(count > 0 && count == source.reduce(0) { $0 + $1.tracks.count })
        precondition(albums.map(\.id) == source.sorted {
            $0.artist.localizedStandardCompare($1.artist) == .orderedAscending
        }.map(\.id))

        let queries = [
            "r", "ro", "ros", "rosa", "rosalia", "ROSALÍA", "Rosali\u{301}a", "  candy\n rosalia  ",
            "TITÍ bad verano", "titi pregunto", "daft punk", "bachata rosa amor", "mañana", "manana",
            "the", "don’t", "4.40", "9:15", "currents nangs disciples", "no-such-track"
        ]
        let titles = albums.flatMap { album in
            [album.artist, album.title] + album.tracks + album.tracks.map { "\(album.artist) \(album.title) \($0)" }
        }
        for query in queries + titles {
            guard case let .matches(matches) = await catalog.page(for: query) else {
                fatalError("No search page for \(query)")
            }
            precondition(matches.elementsEqual(reference(albums, query)) { lhs, rhs in
                lhs.0.id == rhs.0.id && lhs.1 == rhs.1
            }, "Unexpected albums or track positions for \(query)")
        }
        guard case .albums = await catalog.page(for: "") else { fatalError("Unable to clear search") }
        print("Catalog checks passed for \(albums.count) albums, \(count) songs and \(queries.count + titles.count) searches")

        guard CommandLine.arguments.contains("--benchmark") else { return }
        let clock = ContinuousClock()
        var before = [Duration](), after = [Duration]()
        for _ in 0..<21 {
            var oldCount = 0, newCount = 0
            before.append(clock.measure {
                for query in queries { oldCount += reference(albums, query).count }
            })
            after.append(await clock.measure {
                for query in queries {
                    guard case let .matches(matches) = await catalog.page(for: query) else { fatalError() }
                    newCount += matches.count
                }
            })
            precondition(oldCount == newCount)
        }
        print("Median per \(queries.count) searches over 21 warm runs")
        print("Reference \(before.sorted()[10]), indexed \(after.sorted()[10])")
    }
}
