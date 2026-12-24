#if DEBUG && targetEnvironment(simulator) && SONEXO_CARPLAY
import CarPlay
import SwiftUI

// A read-only inspector of CPListTemplate data, not a replacement CarPlay UI.
struct CarPreview: View {
    static func controller() -> UIViewController? {
        let args = ProcessInfo.processInfo.arguments
        guard let flag = args.firstIndex(of: "-SonexoCarPlayPreview"), args.indices.contains(flag + 1) else { return nil }
        let page = args[flag + 1]
        if page == "setup" { return UIHostingController(rootView: CarMusicSetup()) }
        return UIHostingController(rootView: CarPreview(page: page))
    }

    let page: String
    @State private var scene = CarPlaySceneDelegate()
    @State private var lists: [CPListTemplate] = []
    @State private var stack: [CPListTemplate] = []
    @State private var selected = 0

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                if lists.indices.contains(selected) {
                    Picker("CarPlay", selection: $selected) {
                        ForEach(lists.indices, id: \.self) { i in
                            Text(lists[i].title ?? "").tag(i)
                        }
                    }
                    .pickerStyle(.segmented).padding(.horizontal)
                    .onChange(of: selected) { _, _ in stack = [] }
                    let list = stack.last ?? lists[selected]
                    List {
                        #if compiler(>=6.3)
                        if #available(iOS 26.4, *), let header = list.listHeader {
                            HStack(spacing: 18) {
                                Image(uiImage: header.thumbnail.image).resizable().frame(width: 106, height: 106)
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(header.title ?? "").font(.title3.bold())
                                    Text(header.subtitle ?? "").foregroundStyle(.secondary)
                                }
                            }.listRowBackground(Color.clear)
                        }
                        #endif
                        ForEach(list.sections.indices, id: \.self) { index in
                            let section = list.sections[index]
                            Section {
                                ForEach(section.items.indices, id: \.self) { j in
                                    if let item = section.items[j] as? CPListItem {
                                        row(item)
                                    }
                                }
                            } header: {
                                if let header = section.header { Text(header) }
                            }
                        }
                    }.id(ObjectIdentifier(list))
                } else {
                    ProgressView()
                }
            }
            .navigationTitle(localized("Vista previa · CarPlay", "Preview · CarPlay"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                if !stack.isEmpty {
                    ToolbarItem(placement: .topBarLeading) {
                        Button { stack.removeLast() } label: { Image(systemName: "chevron.left") }
                    }
                }
            }
        }
        .tint(Color(red: 1, green: 0.4, blue: 0.47))
        .task {
            lists = await scene.previewLists()
            scene.previewPush = { [target = $stack] list in target.wrappedValue.append(list) }
            if page == "orbit" { selected = 1 }
            if page == "player" { selected = 2 }
            if page == "songs", let item = lists[0].sections.first?.items.first as? CPListItem {
                item.handler?(item) {}
            }
        }
    }

    private func row(_ item: CPListItem) -> some View {
        let folder = item.accessoryType == .disclosureIndicator
        return HStack(spacing: 14) {
            if let image = item.image {
                Image(uiImage: image).resizable().scaledToFit().foregroundStyle(.pink).frame(width: 42, height: 42)
            }
            VStack(alignment: .leading, spacing: 4) {
                Text(item.text ?? "").font(.headline)
                if let detail = item.detailText {
                    Text(detail).font(.subheadline).foregroundStyle(.secondary).lineLimit(1)
                }
            }
            Spacer()
            if folder { Image(systemName: "chevron.right").foregroundStyle(.tertiary) }
        }
        .contentShape(Rectangle())
        .onTapGesture { if folder { item.handler?(item) {} } }
    }
}
#endif
