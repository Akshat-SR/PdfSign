package com.pdfsign.backend.service;

import com.pdfsign.backend.exception.BadRequestException;
import com.pdfsign.backend.model.Signature;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.graphics.image.LosslessFactory;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Path;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class PdfSigningService {

    public void applySignature(Path sourcePath, Path targetPath, Signature signature, String fallbackText) {
        try (PDDocument pdf = Loader.loadPDF(sourcePath.toFile())) {
            int pageIndex = signature.getPageNumber();
            if (pageIndex < 0 || pageIndex >= pdf.getNumberOfPages()) {
                throw new BadRequestException("Invalid PDF page number for signature");
            }

            PDPage page = pdf.getPage(pageIndex);
            try (PDPageContentStream contentStream = new PDPageContentStream(
                    pdf,
                    page,
                    PDPageContentStream.AppendMode.APPEND,
                    true,
                    true
            )) {
                if (signature.getSignatureImageBase64() != null && !signature.getSignatureImageBase64().isBlank()) {
                    BufferedImage image = decodeBase64Image(signature.getSignatureImageBase64());
                    var pdImage = LosslessFactory.createFromImage(pdf, image);
                    contentStream.drawImage(pdImage, signature.getX(), signature.getY(), 120, 50);
                } else {
                    contentStream.beginText();
                    contentStream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD), 12);
                    contentStream.newLineAtOffset(signature.getX(), signature.getY());
                    contentStream.showText(fallbackText);
                    contentStream.endText();
                }
            }

            pdf.save(targetPath.toFile());
        } catch (IOException ex) {
            throw new BadRequestException("Failed to apply signature to PDF");
        }
    }

    private BufferedImage decodeBase64Image(String rawBase64) throws IOException {
        String normalized = rawBase64.contains(",") ? rawBase64.substring(rawBase64.indexOf(',') + 1) : rawBase64;
        byte[] bytes = Base64.getDecoder().decode(normalized);
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
        if (image == null) {
            throw new BadRequestException("Signature image is invalid");
        }
        return image;
    }
}

