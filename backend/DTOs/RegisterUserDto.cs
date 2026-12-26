using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;
public class RegisterUserDto
{     
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } =string.Empty;
    [Required, StringLength(254)]
    [RegularExpression(@"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$", ErrorMessage = "Invalid email address")]
    public string Email { get; set; } =string.Empty;
    [Required, StringLength(128, MinimumLength = 8)]
    public string Password { get; set; } =  string.Empty;
    [Required, RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Invalid phone number")]
    public string Phone { get; set; } =string.Empty;
 }