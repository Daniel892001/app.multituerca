-- MundiTuerca Database Schema for SQL Server (Docker Version)
-- Crear base de datos
CREATE DATABASE MundiTuercaDB;
GO

USE MundiTuercaDB;
GO

-- Tabla de Roles
CREATE TABLE Roles (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(255),
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Tabla de Usuarios
CREATE TABLE Users (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    Name NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(20),
    RoleId INT NOT NULL,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (RoleId) REFERENCES Roles(Id)
);

-- Tabla de Categorías
CREATE TABLE Categories (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Icon NVARCHAR(50),
    ParentId INT NULL,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (ParentId) REFERENCES Categories(Id)
);

-- Tabla de Productos
CREATE TABLE Products (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Description NTEXT,
    Price DECIMAL(10,2) NOT NULL,
    CategoryId INT NOT NULL,
    Brand NVARCHAR(100) NOT NULL,
    VehicleModel NVARCHAR(100),
    VehicleYear NVARCHAR(20),
    PartNumber NVARCHAR(100) UNIQUE,
    Stock INT DEFAULT 0,
    Images NVARCHAR(MAX), -- JSON string
    Specifications NVARCHAR(MAX), -- JSON string
    QRCode NVARCHAR(255),
    Barcode NVARCHAR(255),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (CategoryId) REFERENCES Categories(Id)
);

-- Tabla de Direcciones
CREATE TABLE Addresses (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    Street NVARCHAR(255) NOT NULL,
    City NVARCHAR(100) NOT NULL,
    State NVARCHAR(100) NOT NULL,
    ZipCode NVARCHAR(10) NOT NULL,
    Country NVARCHAR(100) DEFAULT 'México',
    IsDefault BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (UserId) REFERENCES Users(Id)
);

-- Tabla de Pedidos
CREATE TABLE Orders (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    OrderNumber NVARCHAR(50) NOT NULL UNIQUE,
    Total DECIMAL(10,2) NOT NULL,
    Status NVARCHAR(20) DEFAULT 'pending',
    ShippingAddressId INT NOT NULL,
    PaymentMethod NVARCHAR(50),
    Notes NTEXT,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (UserId) REFERENCES Users(Id),
    FOREIGN KEY (ShippingAddressId) REFERENCES Addresses(Id)
);

-- Tabla de Items de Pedido
CREATE TABLE OrderItems (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,
    TotalPrice AS (Quantity * UnitPrice) PERSISTED,
    FOREIGN KEY (OrderId) REFERENCES Orders(Id),
    FOREIGN KEY (ProductId) REFERENCES Products(Id)
);

-- Tabla de Sesiones (para JWT tokens)
CREATE TABLE UserSessions (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    Token NVARCHAR(500) NOT NULL,
    ExpiresAt DATETIME2 NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (UserId) REFERENCES Users(Id)
);

-- Índices para optimización
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_RoleId ON Users(RoleId);
CREATE INDEX IX_Products_CategoryId ON Products(CategoryId);
CREATE INDEX IX_Products_Brand ON Products(Brand);
CREATE INDEX IX_Products_PartNumber ON Products(PartNumber);
CREATE INDEX IX_Orders_UserId ON Orders(UserId);
CREATE INDEX IX_Orders_Status ON Orders(Status);
CREATE INDEX IX_Orders_OrderNumber ON Orders(OrderNumber);

-- Insertar roles por defecto
INSERT INTO Roles (Name, Description) VALUES 
('admin', 'Administrador del sistema'),
('customer', 'Cliente regular'),
('employee', 'Empleado de la empresa');

-- Insertar categorías por defecto
INSERT INTO Categories (Name, Icon) VALUES 
('Motor', 'car-outline'),
('Frenos', 'disc-outline'),
('Suspensión', 'hardware-chip-outline'),
('Filtros', 'funnel-outline'),
('Eléctrico', 'flash-outline'),
('Carrocería', 'car-sport-outline');

-- Insertar usuarios de prueba (contraseñas hasheadas con bcrypt)
-- Contraseña para admin: admin123
-- Contraseña para demo: demo123
INSERT INTO Users (Email, PasswordHash, Name, Phone, RoleId) VALUES 
('admin@mundituerca.com', '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 'Administrador MundiTuerca', '+52 55 1234-5678', 1),
('demo@mundituerca.com', '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 'Usuario Demo', '+52 55 8765-4321', 2),
('empleado@mundituerca.com', '$2b$10$8K1p/a0dqbZ7UNnnJ6RBa.Kfs2ACuAiTA1L5HkqAqk6g8kOmEJvAa', 'Empleado MundiTuerca', '+52 55 5555-5555', 3);

-- Insertar direcciones de prueba para los usuarios
INSERT INTO Addresses (UserId, Street, City, State, ZipCode, Country, IsDefault) VALUES 
(1, 'Av. Reforma 123', 'Ciudad de México', 'CDMX', '06600', 'México', 1),
(2, 'Calle Juárez 456', 'Guadalajara', 'Jalisco', '44100', 'México', 1),
(3, 'Blvd. Constitución 789', 'Monterrey', 'Nuevo León', '64000', 'México', 1);

-- Insertar productos de ejemplo
INSERT INTO Products (Name, Description, Price, CategoryId, Brand, VehicleModel, VehicleYear, PartNumber, Stock, Images, Specifications) VALUES 
('Filtro de Aceite Toyota', 'Filtro de aceite original para motores Toyota 1.8L', 25.99, 4, 'Toyota', 'Corolla', '2018-2023', 'TO-15601-YZZA1', 50, '["assets/images/filtro-aceite.jpg"]', '{"Tipo":"Filtro de aceite","Material":"Papel filtro","Rosca":"3/4-16 UNF"}'),
('Pastillas de Freno Delanteras', 'Pastillas de freno cerámicas para frenos delanteros', 89.99, 2, 'Brembo', 'Civic', '2016-2021', 'BR-P28059', 25, '["assets/images/pastillas-freno.jpg"]', '{"Material":"Cerámico","Posición":"Delantero","Grosor":"17mm"}'),
('Amortiguador Trasero', 'Amortiguador hidráulico para suspensión trasera', 156.50, 3, 'Monroe', 'Sentra', '2019-2024', 'MN-58640', 15, '["assets/images/amortiguador.jpg"]', '{"Tipo":"Hidráulico","Posición":"Trasero","Longitud":"350mm"}'),
('Bujía de Encendido', 'Bujía de platino para motores de gasolina', 12.75, 1, 'NGK', 'Tsuru', '2010-2017', 'NGK-BKR6E', 100, '["assets/images/bujia.jpg"]', '{"Material":"Platino","Gap":"0.8mm","Rosca":"14mm"}'),
('Aceite Motor 5W-30', 'Aceite sintético para motor 5W-30', 45.00, 1, 'Castrol', 'Universal', '2015-2024', 'CTL-5W30-4L', 30, '["assets/images/aceite-motor.jpg"]', '{"Viscosidad":"5W-30","Tipo":"Sintético","Volumen":"4L"}');

GO