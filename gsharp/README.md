# GSharp TechMart checkout sample

A standalone GSharp (G#) console project inside this portfolio. It calculates a TechMart electronics checkout subtotal and adds shipping.

## Run

Install the .NET 10 SDK. From this directory, run:

```powershell
dotnet run --project TechMartOrderTotal.gsproj
```

The project pins `Gsharp.NET.Sdk` version `0.5.767`; NuGet restores it automatically.

## Verified output

```text
TechMart checkout subtotal: 1798
TechMart checkout total with shipping: 1897
```
