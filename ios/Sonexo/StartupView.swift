import SwiftUI

struct StartupView: View {
    let failed: Bool
    let retry: () -> Void
    let catalog: () -> Void
    var behindSheet = false
    let opening: Bool
    var showsGalaxy: Bool { opening && !failed && !behindSheet }
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var active = true
    @State private var pausedAt: Date?
    @State private var start = Date()

    private static let coral = Color(red: 1, green: 0.39, blue: 0.47)
    private var still: Bool { failed || reduceMotion || behindSheet || !active }

    var body: some View {
        GeometryReader { proxy in
            let size = proxy.size
            let wide = size.height < 500 && size.width > size.height * 1.3
            let scale = wide ? min(size.width * 0.40, size.height * 1.08) :
                min(size.width, size.height * (failed ? 0.39 : 0.55), 600)
            ScrollView {
                if wide {
                    HStack(spacing: 0) {
                        artwork(scale).frame(width: size.width * 0.49)
                        VStack(spacing: 24) {
                            status(scale)
                            offlineButton
                        }
                        .frame(maxWidth: .infinity)
                    }
                    .frame(minHeight: size.height)
                } else {
                    VStack(spacing: 0) {
                        Spacer(minLength: 8)
                        artwork(scale)
                        status(scale).padding(.top, 12)
                        Spacer(minLength: 32)
                        offlineButton.padding(.bottom, max(16, size.height * 0.038))
                    }
                    .frame(minHeight: size.height)
                }
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollIndicators(.hidden)
        }
        .background(StarField().ignoresSafeArea())
        .multilineTextAlignment(.center)
        .tint(Self.coral)
        .preferredColorScheme(.dark)
        // The app owns its scene in UIKit, outside a SwiftUI App lifecycle.
        .onReceive(NotificationCenter.default.publisher(for: UIScene.willDeactivateNotification)) { _ in active = false }
        .onReceive(NotificationCenter.default.publisher(for: UIScene.didActivateNotification)) { _ in active = true }
        .onChange(of: still, initial: true) { _, paused in
            if paused {
                pausedAt = Date()
            } else if let pausedAt {
                start += Date().timeIntervalSince(pausedAt)
                self.pausedAt = nil
            }
        }
    }

    private func artwork(_ scale: CGFloat) -> some View {
        // Keep the layout stable as the catalog sheet covers and uncovers it.
        let markSize = scale * (opening ? 0.18 : 0.229)
        return ZStack {
            if showsGalaxy {
                SpiralGalaxy(scale: scale, start: start, pausedAt: pausedAt, still: still)
            }
            Image("LaunchMark")
                .resizable().interpolation(.high)
                .frame(width: markSize, height: markSize)
                .shadow(color: Self.coral.opacity(0.42), radius: scale * 0.052)
        }
        .frame(maxWidth: .infinity)
        .frame(height: scale * (opening ? 0.81 : 0.39))
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private func status(_ scale: CGFloat) -> some View {
        VStack(spacing: 20) {
            Image("Wordmark").resizable().scaledToFit()
                .frame(width: min(238, max(138, scale * 0.46)))
                .accessibilityLabel("Sonexo")
            if failed {
                VStack(spacing: 8) {
                    Text(localized("No se pudo abrir el mapa", "Couldn’t open the map"))
                        .font(.headline)
                    Text(localized("Revisa tu conexión o explora los álbumes del dispositivo.",
                                   "Check your connection or browse the offline catalog."))
                        .foregroundStyle(.secondary).font(.subheadline)
                }
                Button(action: retry) {
                    Label(localized("Reintentar", "Retry"), systemImage: "arrow.clockwise")
                        .font(.headline).padding(.horizontal, 12).frame(minHeight: 34)
                }
                .buttonStyle(.borderedProminent).buttonBorderShape(.capsule)
                .foregroundStyle(.black)
            } else {
                HStack(spacing: 9) {
                    Image(systemName: "waveform")
                        .font(.body.weight(.semibold)).foregroundStyle(Self.coral)
                        .symbolEffect(.variableColor.iterative, options: .repeating, isActive: !still)
                        .accessibilityHidden(true)
                    Text(localized("Cargando tu mapa musical", "Loading your music map"))
                        .font(.subheadline.weight(.medium)).foregroundStyle(.white.opacity(0.78))
                }
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .padding(.horizontal, 16)
        .frame(maxWidth: 410)
    }

    private var offlineButton: some View {
        Button(action: catalog) {
            HStack(spacing: 10) {
                Image(systemName: "opticaldisc").font(.body)
                Text(Shortcut.catalog.item.localizedTitle).font(.subheadline.weight(.medium))
                Image(systemName: "chevron.right").font(.caption2.bold()).foregroundStyle(.secondary)
            }
            .padding(.horizontal, 18).padding(.vertical, 10).frame(minHeight: 46)
            .background(.white.opacity(0.055), in: Capsule())
            .overlay(Capsule().strokeBorder(.white.opacity(0.12), lineWidth: 1))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain).foregroundStyle(.white.opacity(0.9))
        .padding(.horizontal, 14)
    }
}

// Static sky, independent of the animation clock. Each star keeps its position on resize.
private struct StarField: View {
    private static let stars: [CGPoint] = {
        var seed: UInt32 = 17
        func unit() -> CGFloat {
            seed = seed &* 1664525 &+ 1013904223
            return CGFloat(seed) / CGFloat(UInt32.max)
        }
        return (0..<680).map { _ in CGPoint(x: unit(), y: unit()) }
    }()

    var body: some View {
        Canvas { context, size in
            let count = min(Self.stars.count, Int(size.width * size.height / 1500))
            // Batch stars with the same opacity into a single fill.
            var groups = Array(repeating: Path(), count: 9)
            for (i, star) in Self.stars.prefix(count).enumerated() {
                let center = CGPoint(x: star.x * size.width, y: star.y * size.height)
                let r = i.isMultiple(of: 21) ? 1.0 : 0.35 + Double(i % 5) * 0.095
                let rect = CGRect(x: center.x - r, y: center.y - r, width: 2*r, height: 2*r)
                groups[i % groups.count].addEllipse(in: rect)
            }
            for (i, path) in groups.enumerated() where !path.isEmpty {
                context.fill(path, with: .color(.white.opacity(0.12 + Double(i) * 0.055)))
            }
        }
        .background {
            ZStack {
                Color("Background")
                RadialGradient(colors: [Color(red: 0.48, green: 0.08, blue: 0.21).opacity(0.4), .clear],
                               center: UnitPoint(x: 0.07, y: 0.28), startRadius: 0, endRadius: 480)
                RadialGradient(colors: [Color.indigo.opacity(0.26), .clear],
                               center: UnitPoint(x: 0.95, y: 0.63), startRadius: 0, endRadius: 520)
            }
        }
        .accessibilityHidden(true)
    }
}

// Use the same two spiral arms as the My Orbit flight. The diffuse disk is
// bundled locally. Foreground stars move independently at different depths.
private struct SpiralGalaxy: View {
    let scale: CGFloat
    let start: Date
    let pausedAt: Date?
    let still: Bool
    @State private var disk: Image?

    private struct Star {
        let distance, angle, height, size, speed, phaseSin, phaseCos: Double
        let group: Int
        let halo: Color?
    }

    private static let stars: [Star] = {
        var seed: UInt32 = 59137
        func random() -> Double {
            seed = seed &* 1664525 &+ 1013904223
            return Double(seed) / Double(UInt32.max)
        }
        func spread() -> Double { random() + random() + random() - 1.5 }
        return (0..<560).map { index in
            let r = 0.13 + 0.80 * pow(random(), 1.18)
            let arm = Double(index % 2) * .pi - 3.8 * log(r + 0.17) + 0.1 * sin(23 * r)
            let offset = index.isMultiple(of: 6) ? 1.1 : 0.0
            let angle = arm + offset + spread() * 0.33
            let height = spread() * 0.07
            let size = 0.24 + pow(random(), 5) * 0.91
            let phase = random() * 2 * .pi
            let color: Color = index.isMultiple(of: 3) ? .pink : .cyan
            return Star(distance: r, angle: angle, height: height, size: size,
                        speed: 1.18 - r * 0.3, phaseSin: sin(phase), phaseCos: cos(phase),
                        group: index.isMultiple(of: 9) ? 0 : (size > 0.7 ? 1 : 2),
                        halo: size > 1.04 ? color.opacity(0.38) : nil)
        }
    }()

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30, paused: still)) { [disk] clock in
            galaxy(time: (pausedAt ?? clock.date).timeIntervalSince(start), disk: disk)
        }
        .task {
            // Keep the decoded image only while the opening animation is on screen.
            guard disk == nil,
                  let url = Bundle.main.url(forResource: "flight-disk", withExtension: "webp"),
                  let source = UIImage(contentsOfFile: url.path) else { return }
            let prepared = await source.byPreparingForDisplay() ?? source
            if !Task.isCancelled { disk = Image(uiImage: prepared) }
        }
    }

    private func galaxy(time: TimeInterval, disk: Image?) -> some View {
        Canvas { context, size in
            context.translateBy(x: size.width * 0.5, y: size.height * 0.5)
            context.scaleBy(x: scale / 400, y: scale / 400)
            context.rotate(by: .degrees(-19))
            let spin = 0.24 * time
            let radius = 219.0
            let aspect = 0.67
            if let disk {
                var plane = context
                plane.scaleBy(x: 1, y: aspect)
                plane.rotate(by: .radians(spin))
                plane.draw(disk, in: CGRect(x: -radius, y: -radius, width: 2 * radius, height: 2 * radius))
            }
            context.blendMode = .plusLighter
            var core = context
            core.scaleBy(x: 1, y: 0.75)
            glow(&core, at: .zero, radius: 184, color: .indigo.opacity(0.32))
            glow(&core, at: .zero, radius: 118, color: .pink.opacity(0.46))
            glow(&core, at: .zero, radius: 76, color: .orange.opacity(0.72))

            // Project the tilted disk with a small vertical scatter. Inner
            // stars advance a little faster than the outer dust lanes.
            var groups = [Path(), Path(), Path()]
            // Expand sin(phase + 2.4 * time) so all stars share one pair per frame.
            let pulseSin = sin(2.4 * time), pulseCos = cos(2.4 * time)
            for star in Self.stars {
                let angle = star.angle + spin * star.speed
                let x = star.distance * cos(angle)
                let y = star.distance * sin(angle)
                let point = CGPoint(x: x * radius, y: (y * aspect + star.height) * radius)
                let pulse = 0.78 + 0.22 * (star.phaseSin * pulseCos + star.phaseCos * pulseSin)
                let r = star.size * pulse * (1 + 0.16 * y)
                groups[star.group].addEllipse(in: CGRect(x: point.x - r, y: point.y - r, width: 2*r, height: 2*r))
                if let halo = star.halo {
                    glow(&context, at: point, radius: 8 * r, color: halo)
                }
            }
            context.fill(groups[0], with: .color(.pink.opacity(0.9)))
            context.fill(groups[1], with: .color(.white.opacity(0.93)))
            context.fill(groups[2], with: .color(.white.opacity(0.57)))
        }
        .blendMode(.screen)
    }

    private func glow(_ context: inout GraphicsContext, at point: CGPoint, radius: Double, color: Color) {
        let bounds = CGRect(x: point.x - radius, y: point.y - radius, width: 2*radius, height: 2*radius)
        context.fill(Path(ellipseIn: bounds), with: .radialGradient(Gradient(colors: [color, .clear]),
                     center: point, startRadius: 0, endRadius: radius))
    }
}
