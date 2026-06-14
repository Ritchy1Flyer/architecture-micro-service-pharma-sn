# Makefile pour compiler le rapport LaTeX

TEX = pdflatex
BIBTEX = bibtex
TARGET = rapport_architecture
SRC = $(TARGET).tex

.PHONY: all clean view

all: $(TARGET).pdf

$(TARGET).pdf: $(SRC)
	$(TEX) $(SRC)
	$(TEX) $(SRC)  # 2ème passe pour TOC

clean:
	rm -f *.aux *.log *.toc *.out *.lof *.lot

cleanall: clean
	rm -f $(TARGET).pdf

view: $(TARGET).pdf
	xdg-open $(TARGET).pdf 2>/dev/null || open $(TARGET).pdf 2>/dev/null || echo "Ouvrir manuellement $(TARGET).pdf"

help:
	@echo "Commandes disponibles:"
	@echo "  make          - Compiler le PDF"
	@echo "  make view     - Ouvrir le PDF"
	@echo "  make clean    - Supprimer fichiers temporaires"
	@echo "  make cleanall - Supprimer tout (y compris PDF)"
