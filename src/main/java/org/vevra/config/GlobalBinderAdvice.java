package org.vevra.config;

import org.springframework.beans.propertyeditors.StringTrimmerEditor;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.InitBinder;

@ControllerAdvice
public class GlobalBinderAdvice {

    @InitBinder
    public void registerStringTrimmer(WebDataBinder binder) {
        // Trims all String inputs; converts blank strings to null so @NotBlank catches them
        binder.registerCustomEditor(String.class, new StringTrimmerEditor(true));
    }
}
