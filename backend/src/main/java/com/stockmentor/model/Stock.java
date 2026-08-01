package com.stockmentor.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "stocks")
public class Stock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String symbol;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal prevPrice;

    private String sector;

    @Column(precision = 19, scale = 2)
    private BigDecimal high;

    @Column(precision = 19, scale = 2)
    private BigDecimal low;

    private Long volume;

    public Stock() {}

    public Stock(String symbol, String name, BigDecimal price, BigDecimal prevPrice, String sector) {
        this.symbol = symbol;
        this.name = name;
        this.price = price;
        this.prevPrice = prevPrice;
        this.sector = sector;
        this.high = price;
        this.low = price;
        this.volume = 1000000L;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getPrevPrice() { return prevPrice; }
    public void setPrevPrice(BigDecimal prevPrice) { this.prevPrice = prevPrice; }

    public String getSector() { return sector; }
    public void setSector(String sector) { this.sector = sector; }

    public BigDecimal getHigh() { return high; }
    public void setHigh(BigDecimal high) { this.high = high; }

    public BigDecimal getLow() { return low; }
    public void setLow(BigDecimal low) { this.low = low; }

    public Long getVolume() { return volume; }
    public void setVolume(Long volume) { this.volume = volume; }
}
