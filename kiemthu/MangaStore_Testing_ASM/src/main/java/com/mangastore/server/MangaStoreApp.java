package com.mangastore.server;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;

/**
 * Embedded HTTP Server serving the MangaStore static web application for Y1 & Selenium Y4 tests.
 */
public class MangaStoreApp {

    private static final Map<String, String> MIME_TYPES = Map.ofEntries(
            Map.entry("html", "text/html; charset=UTF-8"),
            Map.entry("css", "text/css; charset=UTF-8"),
            Map.entry("js", "application/javascript; charset=UTF-8"),
            Map.entry("json", "application/json; charset=UTF-8"),
            Map.entry("png", "image/png"),
            Map.entry("jpg", "image/jpeg"),
            Map.entry("jpeg", "image/jpeg"),
            Map.entry("gif", "image/gif"),
            Map.entry("svg", "image/svg+xml"),
            Map.entry("webp", "image/webp"),
            Map.entry("woff2", "font/woff2")
    );

    private final int port;
    private final Path webRoot;
    private HttpServer server;

    public MangaStoreApp(int port, Path webRoot) {
        this.port = port;
        this.webRoot = webRoot.toAbsolutePath().normalize();
    }

    public static Path resolveWebRoot() {
        Path local = Paths.get("webapp");
        if (Files.isDirectory(local) && Files.exists(local.resolve("index.html"))) {
            return local.toAbsolutePath().normalize();
        }
        Path parentWed = Paths.get("..", "..", "wedbantruyen");
        if (Files.isDirectory(parentWed) && Files.exists(parentWed.resolve("index.html"))) {
            return parentWed.toAbsolutePath().normalize();
        }
        throw new IllegalStateException("Không tìm thấy thư mục webapp chứa index.html");
    }

    public int start() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.createContext("/", this::handleRequest);
        server.setExecutor(null);
        server.start();
        return server.getAddress().getPort();
    }

    public void stop() {
        if (server != null) {
            server.stop(0);
            server = null;
        }
    }

    private void handleRequest(HttpExchange exchange) throws IOException {
        String rawPath = exchange.getRequestURI().getPath();
        String relPath = (rawPath == null || "/".equals(rawPath)) ? "index.html" : rawPath.replaceFirst("^/+", "");
        Path resolved = webRoot.resolve(relPath).normalize();

        if (!resolved.startsWith(webRoot) || !Files.exists(resolved) || Files.isDirectory(resolved)) {
            byte[] notFound = "404 Not Found".getBytes();
            exchange.sendResponseHeaders(404, notFound.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(notFound);
            }
            return;
        }

        String contentType = detectContentType(resolved.getFileName().toString());
        byte[] content = Files.readAllBytes(resolved);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, content.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(content);
        }
    }

    private String detectContentType(String filename) {
        int idx = filename.lastIndexOf('.');
        String ext = idx >= 0 ? filename.substring(idx + 1).toLowerCase() : "";
        return MIME_TYPES.getOrDefault(ext, "application/octet-stream");
    }

    public static void main(String[] args) throws Exception {
        int listenPort = args.length > 0 ? Integer.parseInt(args[0]) : 8080;
        MangaStoreApp app = new MangaStoreApp(listenPort, resolveWebRoot());
        int actualPort = app.start();
        System.out.println("MangaStore WebApp running at: http://localhost:" + actualPort + "/index.html");
    }
}
