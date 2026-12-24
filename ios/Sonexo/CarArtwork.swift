import UIKit

// A static, text-free thumbnail. The car controls size, layout and touch
// targets. The highlighted point follows the song's position in its group.
@MainActor
enum CarArtwork {
    static func image(songs: [CarSong], orbit: Bool, index: Int? = nil, size: CGFloat = 58) -> UIImage {
        let format = UIGraphicsImageRendererFormat()
        format.scale = 2
        return UIGraphicsImageRenderer(size: CGSize(width: size, height: size), format: format).image { frame in
            let context = frame.cgContext
            context.scaleBy(x: size / 100, y: size / 100)
            let bounds = CGRect(x: 0, y: 0, width: 100, height: 100)
            UIBezierPath(roundedRect: bounds, cornerRadius: 18).addClip()
            let center = CGPoint(x: 50, y: 50)
            func glow(_ p: CGPoint, _ r: CGFloat, _ start: UIColor, _ end: UIColor) {
                let colors = [start.cgColor, end.cgColor] as CFArray
                guard let gradient = CGGradient(colorsSpace: nil, colors: colors, locations: nil) else { return }
                context.drawRadialGradient(gradient, startCenter: p, startRadius: 0,
                                           endCenter: p, endRadius: r, options: [])
            }
            func circle(_ point: CGPoint, _ r: CGFloat) -> CGRect {
                CGRect(x: point.x - r, y: point.y - r, width: 2*r, height: 2*r)
            }
            UIColor(red: 0.035, green: 0.045, blue: 0.12, alpha: 1).setFill()
            context.fill(bounds)
            let coral = UIColor(red: 1, green: 0.29, blue: 0.42, alpha: 1)
            let cyan = UIColor(red: 0.32, green: 0.84, blue: 1, alpha: 1)
            glow(CGPoint(x: 28, y: 66), 80, .systemIndigo.withAlphaComponent(0.58), .clear)
            glow(CGPoint(x: 80, y: 16), 68, coral.withAlphaComponent(0.27), .clear)
            UIColor.white.withAlphaComponent(0.5).setFill()
            for i in 1...58 {
                let p = CGPoint(x: (i*37) % 101, y: (i*i*17) % 97)
                context.fillEllipse(in: circle(p, i % 6 == 0 ? 0.83 : 0.44))
            }
            let start = orbit ? 0 : 1
            let count = min(orbit ? 12 : 8, max(0, songs.count - start))
            let signature = songs.first?.title.utf8.reduce(0) { $0 + Int($1) } ?? 0
            if orbit {
                context.saveGState()
                context.translateBy(x: 50, y: 50)
                context.rotate(by: -.pi / 7)
                context.scaleBy(x: 1, y: 0.72)
                cyan.withAlphaComponent(0.63).setStroke()
                for radius: CGFloat in [23, 35, 47] { context.strokeEllipse(in: circle(.zero, radius)) }
                context.restoreGState()
            }
            for i in 0..<count {
                let t = CGFloat(i) * (orbit ? 2.4 : 2 * .pi / CGFloat(count)) + CGFloat(signature % 24) * 0.25
                let radius = orbit ? CGFloat(23 + (i % 3) * 12) : CGFloat(i.isMultiple(of: 2) ? 38 : 32)
                let x = cos(t) * radius, y = sin(t) * radius * (orbit ? 0.72 : 1)
                let a: CGFloat = orbit ? -.pi / 7 : 0
                let point = CGPoint(x: 50 + x*cos(a) - y*sin(a), y: 50 + x*sin(a) + y*cos(a))
                if !orbit {
                    cyan.withAlphaComponent(0.8).setStroke()
                    context.setLineWidth(1.6)
                    context.move(to: center)
                    context.addQuadCurve(to: point, control: CGPoint(x: 50 + 0.5*x - 0.12*y, y: 50 + 0.5*y + 0.12*x))
                    context.strokePath()
                }
                let selected = index == i + start
                let color: UIColor = selected ? .white : [cyan, coral, .systemMint, .systemPurple][i % 4]
                let r: CGFloat = selected ? 7 : (orbit ? 4.2 : 5.5)
                glow(point, r*2.3, color, .clear)
                color.setFill()
                context.fillEllipse(in: circle(point, r))
                if selected {
                    coral.setStroke()
                    context.strokeEllipse(in: circle(point, r + 2))
                }
            }
            glow(center, 25, coral, .clear)
            glow(center, 12, .white, orbit ? .systemOrange : coral)
            if !orbit && index == 0 {
                UIColor.white.setStroke()
                context.strokeEllipse(in: circle(center, 14))
            }
        }.withRenderingMode(.alwaysOriginal)
    }
}
