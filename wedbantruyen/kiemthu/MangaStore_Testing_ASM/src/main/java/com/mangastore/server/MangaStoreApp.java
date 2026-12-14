package com.mangastore.server;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Embedded HTTP Server bằng Java thuần dùng để chạy ứng dụng web Manga Store (Y1 & Selenium UI Test).
 */
public class MangaStoreApp {
    private final HttpServer server;
    private final Path webRoot;

    public MangaStoreApp(int port, Path webRoot) throws IOException {
        this.webRoot = webRoot.toAbsolutePath().normalize();
        this.server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        this.server.createContext("/", exchange -> {
            String reqPath = exchange.getRequestURI().getPath();
            if ("/".equals(reqPath)) {
                reqPath = "/index.html";
            }
            Path target = this.webRoot.resolve(reqPath.substring(1)).normalize();
            if (!target.startsWith(this.webRoot) || !Files.exists(target) || Files.isDirectory(target)) {
                byte[] notFound = "404 Not Found".getBytes();
                exchange.sendResponseHeaders(404, notFound.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(notFound);
                }
                return;
            }
            byte[] bytes = Files.readAllBytes(target);
            exchange.getResponseHeaders().set("Content-Type", detectContentType(target.toString()));
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
    }

    private String detectContentType(String fileName) {
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".html")) return "text/html; charset=UTF-8";
        if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    public int start() {
        server.start();
        return server.getAddress().getPort();
    }

    public void stop() {
        server.stop(0);
    }

    public static Path resolveWebRoot() {
        Path localWebapp = Paths.get("webapp");
        if (Files.exists(localWebapp.resolve("index.html"))) {
            return localWebapp;
        }
        return Paths.get("..", "..", "wedbantruyen");
    }

    public static void main(String[] args) throws IOException {
        MangaStoreApp app = new MangaStoreApp(8080, resolveWebRoot());
        int port = app.start();
        System.out.println("Manga Store đang chạy tại http://localhost:" + port + "/");
        System.out.println("Cổng Admin: http://localhost:" + port + "/admin.html");
    }
}
