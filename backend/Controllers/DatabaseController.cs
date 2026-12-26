using Microsoft.AspNetCore.Mvc;
using backend.data;
using Microsoft.AspNetCore.Authorization;
 namespace backend.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class DatabaseController : ControllerBase
{
    private readonly AppDbContext _context;

    public DatabaseController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("connection")]
    public async Task<IActionResult> TestConnection()
    {
        try
        {
            bool connected = await _context.Database.CanConnectAsync();
            if (connected)
            {
                return Ok(new { Message = "Database connection successful." });
            }
            else
            {
                return StatusCode(503, new { Error = "Database connection failed." });
            }
        }
        catch (Exception )
        {
            return StatusCode(500, new {  Error = "An error occurred while testing the database connection." });
      
        }
    }
}